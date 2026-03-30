# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev           # Start dev server at localhost:3000
npm run build         # Production build
npm run start         # Start production server
npm run lint          # ESLint check
npm run lint:fix      # ESLint auto-fix
npm run format        # Prettier format all files
npm run format:check  # Check formatting
npm run type-check    # TypeScript type check (no emit)
npm run analyze       # Build with bundle analyzer (ANALYZE=true)

# Unit tests (Vitest + React Testing Library)
npm run test          # Run unit tests
npm run test:ui       # Vitest UI mode
npm run test:coverage # Coverage report

# E2E tests (Playwright) — requires `npx playwright install` first
npm run test:e2e      # Run E2E tests
npm run test:e2e:ui   # Playwright UI mode
npm run test:e2e:report # View last E2E report
```

Run a single unit test file: `npx vitest run src/lib/__tests__/utils.test.ts`

## Architecture

**Next.js 16 App Router** project using TypeScript strict mode, Tailwind CSS 4, and shadcn/ui components.

```
src/
  app/           # App Router pages and layouts
    layout.tsx   # Root layout (fonts, Sentry, Vercel Analytics/Speed Insights)
    page.tsx     # Home page
    chat/        # Chat feature route
  components/
    ui/          # shadcn/ui primitives (button, badge, card, etc.)
    *.tsx        # Page-level components (Header, Footer, HeroSection, etc.)
  lib/
    utils.ts     # Utility functions (cn helper for Tailwind class merging)
  assets/        # Static assets (fonts, images)
e2e/             # Playwright E2E specs
```

**Path alias**: `@/` maps to `src/`.

## Key Patterns

- **UI components**: Built with shadcn/ui + Radix UI primitives. `src/components/ui/` holds base components; page-level compositions live in `src/components/`.
- **Styling**: Tailwind CSS 4 with `prettier-plugin-tailwindcss` for class ordering. Use `cn()` from `@/lib/utils` for conditional class merging.
- **React 19 Compiler**: Enabled in `next.config.ts` (`reactCompiler: true`) — no manual `useMemo`/`useCallback` needed for render optimization.
- **TypeScript**: Strict mode with extra flags (`noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`). All unused vars are errors.
- **Tests**: Unit tests colocated in `__tests__/` subdirectories. E2E tests in `e2e/`. Vitest uses jsdom environment; `@testing-library/jest-dom` matchers are auto-imported via `vitest.setup.ts`.

## Git Conventions

Commitlint enforces Conventional Commits (via Husky pre-commit + commit-msg hooks):

```
feat: add login page
fix: resolve scroll issue in chat
docs: update README
style | refactor | perf | test | chore | revert
```

`lint-staged` runs ESLint + Prettier on staged `.ts/.tsx` files before each commit.

## Environment Variables

Create `.env.local` for local overrides:

```bash
NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn  # Optional: error tracking
```

Sentry is configured in `sentry.client.config.ts`, `sentry.server.config.ts`, and `sentry.edge.config.ts`.
