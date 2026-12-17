---
applyTo: "data/**/*.ts,app/**/*.tsx,components/**/*.tsx"
---

# Data Fetching Instructions

All data fetching in this app happens in Server Components, through helper functions in the `data/` directory. Do not fetch data any other way.

## Rules

- Fetch data only in Server Components. Do not fetch in Client Components, `useEffect`, SWR/TanStack Query, or Route Handlers.
- Put every read helper in `data/` (for example `data/users.ts`). Helpers are plain async functions that return data.
- Only Server Components may call read helpers. Do not import them into Client Components (`"use client"`).
- Mutation helpers in `data/` are called only from Server Actions. See [mutations.instructions.md](/opt/programming/ai/github_copilot_beginner_to_pro/linkshortenerproject/.github/instructions/mutations.instructions.md).
- Helpers wrap Drizzle ORM queries using the shared `db` from [index.ts](/opt/programming/ai/github_copilot_beginner_to_pro/linkshortenerproject/db/index.ts) (`import { db } from "@/db"`). Table definitions come from [schema.ts](/opt/programming/ai/github_copilot_beginner_to_pro/linkshortenerproject/db/schema.ts).
- Do not use `db` directly, and do not write Drizzle queries or raw SQL (`sql`, `db.execute`, template-string SQL) inside Server Components, `app/` pages, layouts, or `components/`. Import a helper from `data/` instead.
- Keep helpers focused: one helper per query shape. Name them by what they return (`getUserById`, `listUsers`).

## Auth and scoping

- Helpers that return user-owned data take the user ID as an argument. The calling Server Component gets it with `const { userId } = await auth()` from `@clerk/nextjs/server`, as described in [auth.instructions.md](/opt/programming/ai/github_copilot_beginner_to_pro/linkshortenerproject/.github/instructions/auth.instructions.md).
- Do not read the user ID inside a helper. Passing it in keeps helpers testable and cache-friendly.
- Check that the user is signed in before calling a helper that returns private data.

## Cache Components

- Wrap any Server Component that awaits a helper in `<Suspense>`, as required by `cacheComponents` in [next.config.ts](/opt/programming/ai/github_copilot_beginner_to_pro/linkshortenerproject/next.config.ts).
- Do not put `auth()` inside a `'use cache'` helper. Pass the user ID in as an argument.

## Verification

- After changing data code, run `npx tsc --noEmit` and `npm run lint`.
- Run `npm run build` when a helper is used in a new route or Suspense boundary.
