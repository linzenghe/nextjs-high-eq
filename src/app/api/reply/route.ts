export const runtime = 'edge';

export async function POST(request: Request) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  if (!accountId || !apiToken) {
    return Response.json(
      { error: 'Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN' },
      { status: 500 }
    );
  }

  const body = await request.json<{ scenario?: string; category?: string }>();
  const { scenario, category = '通用' } = body;

  if (!scenario?.trim()) {
    return Response.json({ error: '请描述场景' }, { status: 400 });
  }

  const systemPrompt = `你是高情商沟通专家。用户描述一个${category}场景，请提供3个不同风格的回复方案，格式如下：

**方案一（理解型）**
"回复内容"
💡 效果说明

**方案二（智慧型）**
"回复内容"
💡 效果说明

**方案三（轻松型）**
"回复内容"
💡 效果说明

要求：回复自然真诚，避免虚伪奉承，${category}场景语气适配。`;

  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/qwen/qwen3-30b-a3b-fp8`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `场景：${scenario}` },
        ],
        stream: true,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    return Response.json({ error }, { status: response.status });
  }

  return new Response(response.body, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
