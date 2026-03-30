     场景高情商回复网站 — 实现计划

     Context

     用户要从零构建一个「场景高情商回复」网站：用户输入社交/职场场景，AI 生成多个高情商回复方案。
     - 前端：Next.js 16 App Router，全新设计（不复用 high-eq UI）
     - 后端：Cloudflare Pages + Workers AI（流式输出）+ D1 数据库
     - 认证：邮箱密码登录，JWT 存 httpOnly Cookie
     - 参考项目：F:/my-project/nextjs-project/high-eq（工程化配置复用）
     - 目标目录：F:/my-project/nextjs-project/nextjs-high-eq（当前为空）

     ---
     技术架构决策

     ┌─────────────┬────────────────────────────────────┬────────────────────────────┐
     │    层面     │                方案                │            原因            │
     ├─────────────┼────────────────────────────────────┼────────────────────────────┤
     │ CF 适配器   │ @cloudflare/next-on-pages          │ 官方维护，稳定             │
     ├─────────────┼────────────────────────────────────┼────────────────────────────┤
     │ AI 模型     │ @cf/qwen/qwen1.5-14b-chat-awq      │ 中文最佳                   │
     ├─────────────┼────────────────────────────────────┼────────────────────────────┤
     │ Auth        │ PBKDF2（Web Crypto API）+ jose JWT │ 纯 Edge 兼容，无 Node 依赖 │
     ├─────────────┼────────────────────────────────────┼────────────────────────────┤
     │ API Runtime │ export const runtime = 'edge'      │ 访问 CF 绑定（DB/AI）必须  │
     ├─────────────┼────────────────────────────────────┼────────────────────────────┤
     │ 密码哈希    │ crypto.subtle.deriveBits (PBKDF2)  │ Edge 可用，无 bcrypt       │
     └─────────────┴────────────────────────────────────┴────────────────────────────┘

     Cloudflare 绑定访问模式（所有 API route 必须）

     import { getRequestContext } from '@cloudflare/next-on-pages';
     export const runtime = 'edge';

     export async function POST(request: Request) {
       const { env } = getRequestContext();
       const db = env.DB;   // D1Database
       const ai = env.AI;   // Ai（Workers AI）
       const secret = env.JWT_SECRET;
     }

     ---
     文件结构

     nextjs-high-eq/
     ├── src/
     │   ├── app/
     │   │   ├── layout.tsx                    # Root layout，Geist 字体
     │   │   ├── globals.css                   # Tailwind CSS 4 + CSS variables
     │   │   ├── page.tsx                      # 落地页（Server Component）
     │   │   ├── chat/page.tsx                 # 聊天主界面（Client Component）
     │   │   ├── login/page.tsx                # 登录页（Client Component）
     │   │   ├── register/page.tsx             # 注册页（Client Component）
     │   │   └── api/
     │   │       ├── auth/register/route.ts    # edge
     │   │       ├── auth/login/route.ts       # edge
     │   │       ├── auth/logout/route.ts      # edge
     │   │       ├── auth/me/route.ts          # edge
     │   │       ├── reply/route.ts            # edge，SSE 流式输出
     │   │       ├── scenarios/route.ts        # edge
     │   │       └── favorites/route.ts        # edge，需登录
     │   ├── components/
     │   │   ├── ui/                           # shadcn/ui 组件
     │   │   │   ├── button.tsx
     │   │   │   ├── card.tsx
     │   │   │   ├── badge.tsx
     │   │   │   ├── input.tsx
     │   │   │   ├── label.tsx
     │   │   │   └── textarea.tsx
     │   │   ├── Header.tsx                    # 顶部导航（含认证状态）
     │   │   └── Footer.tsx                    # 底部
     │   ├── hooks/
     │   │   └── use-stream.ts                 # 消费 SSE 流的 hook
     │   ├── lib/
     │   │   ├── utils.ts                      # cn() 工具函数
     │   │   ├── auth.ts                       # PBKDF2 哈希 + jose JWT
     │   │   └── db.ts                         # D1 查询封装
     │   └── types/
     │       └── env.d.ts                      # CloudflareEnv 接口定义
     ├── migrations/
     │   └── 0001_initial.sql                  # D1 建表 + 初始数据
     ├── e2e/
     │   └── homepage.spec.ts
     ├── wrangler.toml
     ├── next.config.ts
     ├── package.json
     ├── tsconfig.json
     ├── vitest.config.ts
     ├── playwright.config.ts
     ├── eslint.config.mjs
     ├── .prettierrc
     ├── components.json
     ├── commitlint.config.js
     ├── .gitignore
     └── .github/workflows/ci.yml

     ---
     实现步骤

     第一阶段：项目脚手架

     1. package.json

     关键依赖：
     dependencies: next, react, react-dom, jose, clsx, tailwind-merge, class-variance-authority, lucide-react,
     @radix-ui/react-slot

     devDependencies: @cloudflare/next-on-pages, @cloudflare/workers-types, wrangler,
     @tailwindcss/postcss, tailwindcss, tw-animate-css, typescript, eslint, prettier,
     prettier-plugin-tailwindcss, husky, lint-staged, @commitlint/cli, vitest,
     @vitejs/plugin-react, @testing-library/react, @testing-library/jest-dom,
     @playwright/test, @vitest/coverage-v8, jsdom, cross-env, @sentry/nextjs,
     @vercel/analytics, @vercel/speed-insights

     关键 scripts：
     {
       "dev": "next dev",
       "build": "next build",
       "pages:build": "npx @cloudflare/next-on-pages",
       "preview": "npm run build && npm run pages:build && wrangler pages dev",
       "deploy": "npm run build && npm run pages:build && wrangler pages deploy",
       "cf-typegen": "wrangler types",
       "db:create": "wrangler d1 create high-eq-db",
       "db:migrate": "wrangler d1 execute high-eq-db --file migrations/0001_initial.sql",
       "db:migrate:local": "wrangler d1 execute high-eq-db --local --file migrations/0001_initial.sql",
       "lint": "eslint", "lint:fix": "eslint --fix",
       "format": "prettier --write .", "format:check": "prettier --check .",
       "type-check": "tsc --noEmit",
       "test": "vitest", "test:coverage": "vitest --coverage",
       "test:e2e": "playwright test", "prepare": "husky"
     }

     2. wrangler.toml
     name = "nextjs-high-eq"
     pages_build_output_dir = ".vercel/output/static"
     compatibility_date = "2025-01-01"
     compatibility_flags = ["nodejs_compat"]

     [ai]
     binding = "AI"

     [[d1_databases]]
     binding = "DB"
     database_name = "high-eq-db"
     database_id = "FILL_AFTER_CREATE"   # wrangler d1 create high-eq-db 后填入

     [vars]
     JWT_SECRET = "dev-secret-change-in-production"

     3. next.config.ts
     import type { NextConfig } from 'next';
     import { setupDevPlatform } from '@cloudflare/next-on-pages/next-dev';

     if (process.env.NODE_ENV === 'development') {
       await setupDevPlatform();
     }

     export default {
       images: { formats: ['image/avif', 'image/webp'] },
     } satisfies NextConfig;

     4. src/types/env.d.ts
     interface CloudflareEnv {
       DB: D1Database;
       AI: Ai;
       JWT_SECRET: string;
     }

     ---
     第二阶段：数据库与认证

     5. migrations/0001_initial.sql
     CREATE TABLE IF NOT EXISTS users (
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       email TEXT UNIQUE NOT NULL,
       name TEXT NOT NULL,
       password_hash TEXT NOT NULL,   -- "saltHex:hashHex"
       created_at DATETIME DEFAULT CURRENT_TIMESTAMP
     );

     CREATE TABLE IF NOT EXISTS scenarios (
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       category TEXT NOT NULL,        -- '职场'|'情感'|'社交'|'商务'
       title TEXT NOT NULL,
       description TEXT NOT NULL,
       is_featured INTEGER DEFAULT 0,
       view_count INTEGER DEFAULT 0,
       created_at DATETIME DEFAULT CURRENT_TIMESTAMP
     );

     CREATE TABLE IF NOT EXISTS favorites (
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
       category TEXT,
       user_input TEXT NOT NULL,
       ai_reply TEXT NOT NULL,
       created_at DATETIME DEFAULT CURRENT_TIMESTAMP
     );

     CREATE INDEX idx_favorites_user_id ON favorites(user_id);
     CREATE INDEX idx_scenarios_category ON scenarios(category);

     -- 初始场景数据（7条）
     INSERT INTO scenarios (category, title, description, is_featured) VALUES
     ('职场', '领导批评你的方案', '领导在会议上说你的方案不行，要重新做', 1),
     ('职场', '同事抢了你的功劳', '项目成功后，同事向上级汇报时略去了你的贡献', 1),
     ('情感', '对方只回"哦"', '你发了很长的消息，对方只回了"哦"', 1),
     ('情感', '朋友临时取消约定', '朋友以"有事"为由取消了约好的见面', 1),
     ('社交', '被排除在群聊之外', '发现同事有另一个你不在的小群', 0),
     ('商务', '客户拒绝报价', '客户说价格太高，已找到更便宜的供应商', 1),
     ('商务', '合作方突然要求降价', '合同谈到最后，对方突然提出再降 10%', 0);

     6. src/lib/auth.ts — 核心函数

     - hashPassword(password: string): Promise<string>
       - 使用 crypto.getRandomValues 生成 16 字节 salt
       - crypto.subtle.importKey + crypto.subtle.deriveBits（PBKDF2, SHA-256, 100000 次）
       - 返回 "saltHex:hashHex" 格式字符串
     - verifyPassword(password, storedHash): Promise<boolean>
       - 从 storedHash 解析 salt，重新 derive，compare
     - signJwt(payload, secret): Promise<string>
       - new SignJWT(payload).setProtectedHeader({alg:'HS256'}).setExpirationTime('7d').sign(secret)
     - verifyJwt(token, secret): Promise<JWTPayload>
       - jwtVerify(token, secret) → 返回 payload
     - getAuthUser(request, env): Promise<{id,email,name}|null>
       - 从 request.headers.get('cookie') 解析 auth_token
       - 验证 JWT，查 D1 users 表

     ---
     第三阶段：API Routes

     所有路由均 export const runtime = 'edge'，通过 getRequestContext() 访问绑定。

     7. POST /api/auth/register
     - 验证 email 格式 + 密码长度（≥8）+ name 非空
     - db.prepare('SELECT id FROM users WHERE email=?').bind(email).first() 检查唯一性
     - hashPassword → insert → signJwt → Set-Cookie（httpOnly, Secure, SameSite=Lax, Path=/）
     - 返回 {user: {id, email, name}}

     8. POST /api/auth/login
     - 查用户 → verifyPassword → signJwt → Set-Cookie
     - 失败返回 401

     9. POST /api/auth/logout
     - Set-Cookie: auth_token=; Max-Age=0; Path=/

     10. GET /api/auth/me
     - getAuthUser → 返回用户信息，未登录 401

     11. POST /api/reply（流式输出核心）

     export async function POST(request: Request) {
       const { env } = getRequestContext();
       const { scenario, category } = await request.json();

       const systemPrompt = `你是高情商沟通专家。用户描述一个${category}场景，
     请提供3个不同风格的回复方案，格式如下：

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

       const stream = await env.AI.run('@cf/qwen/qwen1.5-14b-chat-awq', {
         messages: [
           { role: 'system', content: systemPrompt },
           { role: 'user', content: `场景：${scenario}` },
         ],
         stream: true,
       });

       return new Response(stream as ReadableStream, {
         headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
       });
     }

     12. GET /api/scenarios
     - 支持 ?category=职场 或 ?featured=1 查询参数
     - 返回场景列表

     13. GET/POST /api/favorites
     - 需要 auth（getAuthUser），否则 401
     - GET：查询当前用户收藏列表
     - POST：保存 {category, user_input, ai_reply} 到 favorites 表

     ---
     第四阶段：UI 组件

     14. src/lib/utils.ts — cn() = clsx + tailwind-merge（与 high-eq 相同）

     15. shadcn/ui 组件（new-york 风格，参考 high-eq patterns）
     - ui/button.tsx — CVA variants：default/outline/ghost/link，sizes：sm/default/lg/icon
     - ui/card.tsx — Card + CardHeader/Content/Footer
     - ui/badge.tsx — CVA variants：default/secondary/outline
     - ui/input.tsx — 标准 HTML input 封装
     - ui/label.tsx — Radix Label
     - ui/textarea.tsx — 自动扩展高度

     16. src/components/Header.tsx
     - 含 Logo（紫蓝渐变）、导航链接、登录/用户头像按钮
     - 通过 useEffect + /api/auth/me 获取登录状态
     - 滚动时背景加 blur

     17. src/components/Footer.tsx
     - 链接：价格/条款/隐私政策
     - 备案信息（若需要）

     ---
     第五阶段：页面

     18. src/app/layout.tsx
     - Geist 字体（Google Fonts）
     - lang="zh-CN"
     - Vercel Analytics + SpeedInsights
     - metadata: title "HighEQ", description

     19. src/app/page.tsx（落地页，Server Component）

     页面结构：
     Hero Section
       └─ 渐变标题："说对话，从此不再尴尬"
       └─ 副标题 + "立即体验" CTA → /chat
       └─ 简洁装饰元素

     场景分类展示（4 卡片）
       └─ 职场 / 情感 / 社交 / 商务
       └─ 从 /api/scenarios?featured=1 获取示例（Server fetch）

     示例演示区
       └─ 展示 2 条示例：[场景输入] → [AI 回复]
       └─ 静态内容

     底部 CTA
       └─ 注册 / 登录按钮

     20. src/app/chat/page.tsx（Client Component）

     布局：两栏（sidebar 280px + main flex-1）

     左侧边栏：
     - Logo + "新对话"按钮
     - 历史对话列表（登录后显示，调 /api/favorites）
     - 底部：未登录显示"登录"按钮，已登录显示用户名 + 登出

     主区域：
     - 空状态：欢迎语 + 场景分类 tabs（职场/情感/社交/商务）+ 示例场景卡片
     - 对话区域：用户消息气泡 + AI 回复区域（流式渲染）
     - 底部输入区：
       - Textarea（最小 48px，自动扩展至 200px）
       - 场景分类选择器（下拉或 chips）
       - 发送按钮（loading 状态时禁用 + spinner）
       - 若已有回复：收藏按钮（登录后可用）

     流式渲染逻辑（use-stream hook）：
     // src/hooks/use-stream.ts
     export function useStream() {
       const [content, setContent] = useState('');
       const [loading, setLoading] = useState(false);

       const startStream = async (scenario: string, category: string) => {
         setLoading(true);
         setContent('');
         const res = await fetch('/api/reply', {
           method: 'POST',
           body: JSON.stringify({ scenario, category }),
           headers: { 'Content-Type': 'application/json' },
         });
         const reader = res.body!.getReader();
         const decoder = new TextDecoder();
         // Workers AI SSE 格式: "data: {"response":"token"}\n\n"
         while (true) {
           const { done, value } = await reader.read();
           if (done) break;
           const text = decoder.decode(value);
           // 解析 SSE data 行，拼接 response token
           for (const line of text.split('\n')) {
             if (line.startsWith('data: ') && line !== 'data: [DONE]') {
               const json = JSON.parse(line.slice(6));
               setContent(prev => prev + (json.response ?? ''));
             }
           }
         }
         setLoading(false);
       };

       return { content, loading, startStream };
     }

     21. src/app/login/page.tsx
     - 邮箱 + 密码表单
     - POST /api/auth/login → 成功 redirect /chat
     - 含"前往注册"链接

     22. src/app/register/page.tsx
     - 姓名 + 邮箱 + 密码表单
     - POST /api/auth/register → 成功 redirect /chat

     ---
     第六阶段：工程化配置

     23. 复用 high-eq 的配置文件（内容基本相同）
     - tsconfig.json（strict + CF 路径）
     - eslint.config.mjs
     - .prettierrc
     - vitest.config.ts（exclude e2e）
     - playwright.config.ts
     - commitlint.config.js
     - .gitignore
     - .husky/pre-commit（lint-staged）+ .husky/commit-msg（commitlint）
     - .github/workflows/ci.yml（加 CF 部署 step）

     tsconfig.json 额外注意：需确保 @cloudflare/workers-types 在 types 中，或在 env.d.ts 中 /// <reference
     types="@cloudflare/workers-types" />

     ---
     本地开发流程

     # 1. 安装依赖
     npm install

     # 2. 创建 D1 数据库（线上）→ 获取 database_id → 填入 wrangler.toml
     wrangler d1 create high-eq-db

     # 3. 执行本地迁移
     npm run db:migrate:local

     # 4. 启动开发服务器（next.config.ts 中 setupDevPlatform() 模拟 CF 绑定）
     npm run dev

     ▎ ⚠️ setupDevPlatform() 会读取 wrangler.toml，本地模拟 D1/AI。
     ▎ AI 绑定在本地可能无法调用，可在 reply/route.ts 加 fallback mock。

     ---
     部署流程

     # 构建 + 适配 Cloudflare
     npm run build && npm run pages:build

     # 部署到 Cloudflare Pages
     wrangler pages deploy .vercel/output/static

     # 执行线上数据库迁移
     npm run db:migrate

     # 在 Cloudflare Dashboard 设置生产环境 secrets：
     # JWT_SECRET（强随机字符串）
     wrangler pages secret put JWT_SECRET

     ---
     验证方案

     1. 单元测试：npm run test — 覆盖 auth.ts（hashPassword/verifyPassword/JWT）、utils.ts
     2. 本地集成：npm run dev → 访问 localhost:3000，测试注册/登录/流式回复
     3. E2E：npm run test:e2e — 覆盖落地页加载、登录注册流程、发送场景获取回复
     4. Preview 部署：npm run preview — 本地模拟完整 CF Pages 环境
     5. 类型检查：npm run type-check — 确保 CloudflareEnv 类型正确

     ---
     关键注意事项

     1. 所有访问 DB/AI 的路由必须 export const runtime = 'edge'，否则 getRequestContext() 报错
     2. @cloudflare/next-on-pages 不支持部分 Node.js API（如 crypto 模块需用 Web Crypto API）
     3. Workers AI Streaming 格式：返回 SSE，每行 data: {"response":"token"}，结束为 data: [DONE]
     4. wrangler.toml 的 database_id 必须在 wrangler d1 create 后填入真实 ID
     5. 生产环境 JWT_SECRET 必须通过 wrangler pages secret put 设置，不能写在 wrangler.toml vars 中
     6. jose 包 替代 jsonwebtoken，因 jsonwebtoken 不兼容 Edge Runtime