# devto-clone2

A 1:1 clone of dev.to (pixel-for-pixel look + basic functions), built as a tutor assignment.
The tutor quizzes the student on how it works, so **understanding every piece matters more than finished code**.

## How to work with me (teaching style)

- Hands-on, one lesson at a time.
- **CSS files (`*.css`): Claude edits them directly** (measure dev.to, apply exact values, summarize what changed).
- **Everything else (`.tsx`, `.ts`, API, Prisma, config, git): Claude guides, I type it.** Show the code to write,
  where it goes, and explain WHAT and WHY — don't edit those files yourself.
- Plain explanations, short "why it works" notes, and a few check-yourself quiz questions per lesson.
- After changing files, summarize the diff so I can explain it to my tutor.
- Each lesson goes on its own git branch (`feat/...`) and is merged by PR.

## Pixel-matching rules

- Measure dev.to (Chrome DevTools Computed/Styles, or `tools/measure.mjs`) and copy exact values; comment `/* measured */`.
- All CSS goes in `apps/web/src/app/globals.css` (no CSS modules / Tailwind).
- Mobile-first: base styles for small screens, then `min-width` media queries.
- `node tools/measure.mjs` (flags: `--all`, `--width 800`, `--show`) compares dev.to and localhost:3000 and prints
  CSS values that differ. If it says NOT FOUND, fix the selector in its `PAIRS` list.

## Stack (pnpm monorepo)

- `apps/web` — Next.js, port 3000. This Next.js version has breaking changes: read `node_modules/next/dist/docs/` before using unfamiliar APIs (see `apps/web/AGENTS.md`).
- `apps/api` — NestJS + Prisma + Postgres, port 4000.
- `packages/contract` — shared ts-rest API contract. Rebuild after changes: `pnpm --filter @devto/contract build`.
- Run both at once (two terminals): `pnpm dev` in `apps/api` and in `apps/web`.
- Deployed on Railway (services `web` and `@devto/api`): https://devtoweb-production.up.railway.app
- Repo: github.com/Mystl-birb/devto-clone

## Lesson roadmap

Done: 1 setup · 2-3 running locally / how pieces connect · 4 header (4b logo + search icons) · 5 Prisma database ·
6 Google login (6b login page pixels, 6c hide header on login) · Railway deploy

In progress: **7 Home feed** (branch `feat/home-feed`) — Post table, `GET /api/posts` with pagination, 3-column home.
Layout: `240px 2fr 1fr` (>=1024px), `2fr 5fr` (768-1023px), 1 column below 768; gap 16, padding 16, max-width 1380.
7b infinite scroll (`InfiniteFeed.tsx`, loads next page using `hasMore`). No seed data — lesson 8 imports real articles.

Next: 8 import real articles from `dev.to/api/articles` (authors → users, articles → posts) · 9 single post page ·
10 right sidebar · 11 create/edit posts · 12 reactions · 13 comments · 14 profile · 15 tags · 16 search ·
17 reading list · 18 notifications · 19 responsive + dark mode · 20 final pixel check + deploy
