import { getRequestContext } from '@cloudflare/next-on-pages';
import { getScenarios } from '@/lib/db';

export const runtime = 'edge';

export async function GET(request: Request) {
  const { env } = getRequestContext();
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') ?? undefined;
  const featured = searchParams.get('featured') === '1';

  const scenarios = await getScenarios(env.DB, { category, featured });
  return Response.json({ scenarios });
}
