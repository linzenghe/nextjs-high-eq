import { getRequestContext } from '@cloudflare/next-on-pages';
import { hashPassword, signJwt } from '@/lib/auth';
import { createUser, getUserByEmail } from '@/lib/db';

export const runtime = 'edge';

export async function POST(request: Request) {
  const { env } = getRequestContext();
  const body = await request.json<{ email?: string; name?: string; password?: string }>();
  const { email, name, password } = body;

  if (!email || !name || !password) {
    return Response.json({ error: '请填写所有必填字段' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: '邮箱格式不正确' }, { status: 400 });
  }
  if (password.length < 8) {
    return Response.json({ error: '密码至少 8 位' }, { status: 400 });
  }
  if (name.trim().length === 0) {
    return Response.json({ error: '姓名不能为空' }, { status: 400 });
  }

  const existing = await getUserByEmail(env.DB, email);
  if (existing) {
    return Response.json({ error: '该邮箱已注册' }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser(env.DB, email, name.trim(), passwordHash);
  const token = await signJwt({ id: user.id, email: user.email, name: user.name }, env.JWT_SECRET);

  const response = Response.json({ user: { id: user.id, email: user.email, name: user.name } });
  response.headers.set(
    'Set-Cookie',
    `auth_token=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${7 * 24 * 3600}`,
  );
  return response;
}
