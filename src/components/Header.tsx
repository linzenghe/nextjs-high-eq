'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LogOut, User, Zap } from 'lucide-react';

interface AuthUser {
  id: number;
  email: string;
  name: string;
}

export default function Header() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json<{ user: AuthUser }>() : null))
      .then((data) => setUser(data?.user ?? null))
      .catch(() => null);
  }, []);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-200 ${scrolled ? 'border-b bg-background/80 backdrop-blur-md' : 'bg-transparent'}`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          <Zap className="h-6 w-6 text-violet-500" />
          <span className="bg-gradient-to-r from-violet-600 to-blue-500 bg-clip-text text-xl font-bold text-transparent">
            HighEQ
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/chat" className="text-sm text-muted-foreground hover:text-foreground">
            开始体验
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                {user.name}
              </span>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">登录</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register">注册</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
