import { getRequestContext } from '@cloudflare/next-on-pages';
import { getAuthUser } from '@/lib/auth';
import { getFavoritesByUser, createFavorite } from '@/lib/db';

export const runtime = 'edge';

export async function GET(request: Request) {
  const { env } = getRequestContext();
  const user = await getAuthUser(request, env);
  if (!user) {
    return Response.json({ error: '请先登录' }, { status: 401 });
  }

  const favorites = await getFavoritesByUser(env.DB, user.id);
  return Response.json({ favorites });
}

export async function POST(request: Request) {
  const { env } = getRequestContext();
  const user = await getAuthUser(request, env);
  if (!user) {
    return Response.json({ error: '请先登录' }, { status: 401 });
  }

  const body = await request.json<{
    category?: string;
    user_input?: string;
    ai_reply?: string;
  }>();
  const { category, user_input, ai_reply } = body;

  if (!user_input || !ai_reply) {
    return Response.json({ error: '缺少必要参数' }, { status: 400 });
  }

  const favorite = await createFavorite(env.DB, user.id, category ?? null, user_input, ai_reply);
  return Response.json({ favorite }, { status: 201 });
}
