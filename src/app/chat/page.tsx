'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Zap,
  Plus,
  Send,
  Bookmark,
  BookmarkCheck,
  Loader2,
  Briefcase,
  Heart,
  MessageCircle,
  TrendingUp,
  LogOut,
  LogIn,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useStream } from '@/hooks/use-stream';

const CATEGORIES = ['职场', '情感', '社交', '商务'] as const;
type Category = (typeof CATEGORIES)[number];

const CATEGORY_ICONS: Record<Category, React.ElementType> = {
  职场: Briefcase,
  情感: Heart,
  社交: MessageCircle,
  商务: TrendingUp,
};

interface AuthUser {
  id: number;
  email: string;
  name: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  category?: string;
}

interface Favorite {
  id: number;
  category: string | null;
  user_input: string;
  ai_reply: string;
  created_at: string;
}

function ChatContent() {
  const searchParams = useSearchParams();
  const initialCategory = (searchParams.get('category') as Category) ?? '职场';

  const [user, setUser] = useState<AuthUser | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [category, setCategory] = useState<Category>(initialCategory);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const bottomRef = useRef<HTMLDivElement>(null);

  const { content, loading, error, startStream, reset } = useStream();

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json<{ user: AuthUser }>() : null))
      .then((data) => {
        setUser(data?.user ?? null);
        if (data?.user) fetchFavorites();
      })
      .catch(() => null);
  }, []);

  const fetchFavorites = async () => {
    const res = await fetch('/api/favorites');
    if (res.ok) {
      const data = await res.json<{ favorites: Favorite[] }>();
      setFavorites(data.favorites);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, content]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const scenario = input.trim();
    setInput('');
    reset();
    setMessages((prev) => [...prev, { role: 'user', content: scenario, category }]);
    await startStream(scenario, category);
  };

  // When streaming finishes, add assistant message
  useEffect(() => {
    if (!loading && content) {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant') return prev;
        return [...prev, { role: 'assistant', content }];
      });
    }
  }, [loading, content]);

  const handleSave = async (userInput: string, aiReply: string) => {
    if (!user) return;
    const key = `${userInput}::${aiReply}`;
    if (savedIds.has(key)) return;
    const res = await fetch('/api/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, user_input: userInput, ai_reply: aiReply }),
    });
    if (res.ok) {
      setSavedIds((prev) => new Set([...prev, key]));
      await fetchFavorites();
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setFavorites([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside className="flex w-72 shrink-0 flex-col border-r bg-muted/30">
        <div className="flex items-center justify-between p-4">
          <Link href="/" className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-violet-500" />
            <span className="bg-gradient-to-r from-violet-600 to-blue-500 bg-clip-text font-bold text-transparent">
              HighEQ
            </span>
          </Link>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setMessages([]);
              reset();
            }}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {user && favorites.length > 0 ? (
            <div>
              <p className="mb-2 px-2 text-xs font-medium text-muted-foreground">已收藏</p>
              {favorites.map((fav) => (
                <button
                  key={fav.id}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-accent"
                  onClick={() => {
                    setMessages([
                      { role: 'user', content: fav.user_input, category: fav.category ?? undefined },
                      { role: 'assistant', content: fav.ai_reply },
                    ]);
                    reset();
                  }}
                >
                  <p className="truncate text-foreground">{fav.user_input}</p>
                  <p className="truncate text-xs text-muted-foreground">{fav.category}</p>
                </button>
              ))}
            </div>
          ) : (
            <p className="px-2 text-xs text-muted-foreground">
              {user ? '暂无收藏' : '登录后可保存收藏'}
            </p>
          )}
        </div>

        <div className="border-t p-4">
          {user ? (
            <div className="flex items-center justify-between">
              <span className="truncate text-sm text-muted-foreground">{user.name}</span>
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button variant="outline" className="w-full" asChild>
              <Link href="/login">
                <LogIn className="mr-2 h-4 w-4" />
                登录
              </Link>
            </Button>
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6">
          {messages.length === 0 && !loading ? (
            <div className="flex h-full flex-col items-center justify-center gap-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold">你好！我是 HighEQ</h2>
                <p className="mt-2 text-muted-foreground">描述你遇到的社交场景，我来帮你想高情商回复</p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {CATEGORIES.map((cat) => {
                  const Icon = CATEGORY_ICONS[cat];
                  return (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat)}
                      className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm transition-colors hover:bg-accent ${category === cat ? 'border-primary bg-primary/5' : ''}`}
                    >
                      <Icon className="h-6 w-6 text-muted-foreground" />
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-6">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'user' ? (
                    <div className="max-w-[70%]">
                      {msg.category && (
                        <div className="mb-1 flex justify-end">
                          <Badge variant="secondary">{msg.category}</Badge>
                        </div>
                      )}
                      <div className="rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-primary-foreground">
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    <div className="max-w-[85%]">
                      <div className="rounded-2xl rounded-tl-sm border bg-card px-4 py-3">
                        <pre className="whitespace-pre-wrap font-sans text-sm">{msg.content}</pre>
                      </div>
                      {user && (
                        <button
                          onClick={() => {
                            const userMsg = messages[i - 1];
                            if (userMsg) void handleSave(userMsg.content, msg.content);
                          }}
                          className="mt-1 flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                        >
                          {savedIds.has(`${messages[i - 1]?.content}::${msg.content}`) ? (
                            <>
                              <BookmarkCheck className="h-3 w-3 text-violet-500" /> 已收藏
                            </>
                          ) : (
                            <>
                              <Bookmark className="h-3 w-3" /> 收藏
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {/* Streaming */}
              {loading && (
                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-2xl rounded-tl-sm border bg-card px-4 py-3">
                    {content ? (
                      <pre className="whitespace-pre-wrap font-sans text-sm">{content}</pre>
                    ) : (
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    )}
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                  {error}
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <div className="border-t bg-background p-4">
          <div className="mx-auto max-w-3xl">
            <div className="mb-3 flex gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3 py-1 text-xs transition-colors ${category === cat ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="描述你的场景，例如：领导批评了我的方案..."
                className="min-h-[48px] max-h-[200px] flex-1 resize-none"
                rows={1}
              />
              <Button
                onClick={() => void handleSend()}
                disabled={loading || !input.trim()}
                size="icon"
                className="h-12 w-12 shrink-0"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense>
      <ChatContent />
    </Suspense>
  );
}
