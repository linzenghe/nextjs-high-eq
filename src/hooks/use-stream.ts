'use client';

import { useState } from 'react';

export function useStream() {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startStream = async (scenario: string, category: string) => {
    setLoading(true);
    setContent('');
    setError(null);

    try {
      const res = await fetch('/api/reply', {
        method: 'POST',
        body: JSON.stringify({ scenario, category }),
        headers: { 'Content-Type': 'application/json' },
      });

      if (!res.ok) {
        const data = await res.json<{ error?: string }>();
        throw new Error(data.error ?? '请求失败');
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value);
        for (const line of text.split('\n')) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const json = JSON.parse(line.slice(6)) as { response?: string };
              setContent((prev) => prev + (json.response ?? ''));
            } catch {
              // ignore malformed SSE lines
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '未知错误');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setContent('');
    setError(null);
  };

  return { content, loading, error, startStream, reset };
}
