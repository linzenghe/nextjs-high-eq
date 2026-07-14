import Link from 'next/link';
import { ArrowRight, Briefcase, Heart, MessageCircle, TrendingUp } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const CATEGORIES = [
  {
    label: '职场',
    icon: Briefcase,
    color: 'from-blue-500 to-cyan-400',
    desc: '应对领导批评、同事矛盾、职场政治',
  },
  {
    label: '情感',
    icon: Heart,
    color: 'from-pink-500 to-rose-400',
    desc: '处理感情冷淡、亲密沟通、关系修复',
  },
  {
    label: '社交',
    icon: MessageCircle,
    color: 'from-violet-500 to-purple-400',
    desc: '化解尴尬、维护关系、拒绝请求',
  },
  {
    label: '商务',
    icon: TrendingUp,
    color: 'from-amber-500 to-orange-400',
    desc: '谈判博弈、客户维护、合作洽谈',
  },
];

const EXAMPLES = [
  {
    category: '职场',
    scenario: '领导在会议上说你的方案不行，要重新做',
    reply:
      '感谢您的反馈，您说得对，我对市场部分的调研确实还不够深入。能请您指点一下最关键的改进方向吗？我想确保修改后的方案能真正解决核心问题。',
    tip: '承认不足，主动求教，展示改进意愿',
  },
  {
    category: '情感',
    scenario: '你发了很长的消息，对方只回了"哦"',
    reply: '看来我说的有点多，把你淹没了？说说你今天过得怎么样吧，我想听你聊聊。',
    tip: '不纠结对方的冷淡，轻松转移话题',
  },
];

export default async function HomePage() {
  let featuredScenarios: Array<{
    id: number;
    category: string;
    title: string;
    description: string;
  }> = [];
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? 'http://localhost:3000';
    const res = await fetch(`${baseUrl}/api/scenarios?featured=1`, { next: { revalidate: 3600 } });
    if (res.ok) {
      const data = await res.json<{ scenarios: typeof featuredScenarios }>();
      featuredScenarios = data.scenarios.slice(0, 4);
    }
  } catch {
    // fallback to empty list if DB not available during build
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden px-4 py-24 text-center">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="absolute top-24 right-1/4 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
        </div>
        <div className="mx-auto max-w-3xl">
          <Badge variant="secondary" className="mb-6">
            AI 高情商回复助手
          </Badge>
          <h1 className="mb-6 text-5xl leading-tight font-bold tracking-tight md:text-6xl">
            说对话，
            <span className="bg-gradient-to-r from-violet-600 to-blue-500 bg-clip-text text-transparent">
              从此不再尴尬
            </span>
          </h1>
          <p className="text-muted-foreground mb-8 text-xl">
            输入你遇到的社交/职场场景，AI 即刻生成 3 种高情商回复方案，
            <br className="hidden md:block" />
            理解型、智慧型、轻松型任你选择。
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button size="lg" asChild>
              <Link href="/chat">
                立即体验 <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/register">免费注册</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-10 text-center text-3xl font-bold">覆盖四大场景</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((cat) => (
              <Link key={cat.label} href={`/chat?category=${cat.label}`}>
                <Card className="group cursor-pointer transition-shadow hover:shadow-lg">
                  <CardHeader>
                    <div
                      className={`mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${cat.color} text-white`}
                    >
                      <cat.icon className="h-6 w-6" />
                    </div>
                    <CardTitle>{cat.label}</CardTitle>
                    <CardDescription>{cat.desc}</CardDescription>
                  </CardHeader>
                  {featuredScenarios.filter((s) => s.category === cat.label).length > 0 && (
                    <CardContent>
                      {featuredScenarios
                        .filter((s) => s.category === cat.label)
                        .slice(0, 1)
                        .map((s) => (
                          <p key={s.id} className="text-muted-foreground text-xs">
                            例：{s.title}
                          </p>
                        ))}
                    </CardContent>
                  )}
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Examples */}
      <section className="bg-muted/40 px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-10 text-center text-3xl font-bold">效果示例</h2>
          <div className="space-y-6">
            {EXAMPLES.map((ex, i) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <div className="mb-4 flex items-start gap-3">
                    <Badge variant="secondary">{ex.category}</Badge>
                    <p className="text-muted-foreground text-sm">{ex.scenario}</p>
                  </div>
                  <div className="rounded-lg border-l-4 border-violet-500 bg-violet-50 p-4 dark:bg-violet-950/20">
                    <p className="text-sm font-medium">AI 推荐回复</p>
                    <p className="mt-1 text-sm">&quot;{ex.reply}&quot;</p>
                    <p className="text-muted-foreground mt-2 text-xs">💡 {ex.tip}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-20 text-center">
        <div className="mx-auto max-w-xl">
          <h2 className="mb-4 text-3xl font-bold">准备好提升你的情商了吗？</h2>
          <p className="text-muted-foreground mb-8">
            注册免费账号，解锁收藏功能，随时回顾你最喜欢的回复
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Button size="lg" asChild>
              <Link href="/register">
                免费注册 <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="ghost" size="lg" asChild>
              <Link href="/login">已有账号？登录</Link>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
