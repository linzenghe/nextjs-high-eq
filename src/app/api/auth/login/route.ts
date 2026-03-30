import { getRequestContext } from '@cloudflare/next-on-pages';
import { verifyPassword, signJwt } from '@/lib/auth';
import { getUserByEmail } from '@/lib/db';

export const runtime = 'edge';

export async function POST(request: Request) {
  const { env } = getRequestContext();
  const body = await request.json<{ email?: string; password?: string }>();
  const { email, password } = body;

  if (!email || !password) {
    return Response.json({ error: '请填写邮箱和密码' }, { status: 400 });
  }

  const user = await getUserByEmail(env.DB, email);
  if (!user) {
    return Response.json({ error: '邮箱或密码错误' }, { status: 401 });
  }

  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    return Response.json({ error: '邮箱或密码错误' }, { status: 401 });
  }

  const token = await signJwt({ id: user.id, email: user.email, name: user.name }, env.JWT_SECRET);

  const response = Response.json({ user: { id: user.id, email: user.email, name: user.name } });
  response.headers.set(
    'Set-Cookie',
    `auth_token=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${7 * 24 * 3600}`,
  );
  return response;
}
