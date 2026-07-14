// import Link from 'next/link';
import { Zap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-background border-t">
      <div className="mx-auto max-w-6xl px-4 py-4">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-violet-500" />
            <span className="bg-gradient-to-r from-violet-600 to-blue-500 bg-clip-text font-bold text-transparent">
              HighEQ
            </span>
          </div>
          <p className="text-muted-foreground text-xs">
            © {new Date().getFullYear()} HighEQ. 用 AI 提升沟通情商。
          </p>
        </div>
      </div>
    </footer>
  );
}
