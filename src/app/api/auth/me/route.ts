import { getRequestContext } from '@cloudflare/next-on-pages';
import { getAuthUser } from '@/lib/auth';

export const runtime = 'edge';

export async function GET(request: Request) {
  const { env } = getRequestContext();
  const user = await getAuthUser(request, env);
  if (!user) {
    return Response.json({ error: '未登录' }, { status: 401 });
  }
  return Response.json({ user });
}
