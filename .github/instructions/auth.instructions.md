---
applyTo: "proxy.ts,app/**/*.ts,app/**/*.tsx,components/**/*.tsx,lib/**/*.ts"
---

# Auth Instructions

All authentication and authorization in this app is handled by Clerk (`@clerk/nextjs`). Do not implement auth any other way.

## Rules

- Do not build custom login, signup, sessions, password storage, JWT issuing, OAuth flows, or role checks by hand. Do not add other auth libraries (for example NextAuth/Auth.js, Lucia, Passport, bcrypt-based user tables).
- Do not trust user identity from request bodies, query params, or headers. Get the user from Clerk's `auth()` (server) or `useAuth()` (client).
- Use Clerk's prebuilt components (`SignInButton`, `SignUpButton`, `UserButton`, `Show`) for auth UI. Do not hand-build sign-in forms.

## Skill

For any Clerk-related code, follow the `clerk-nextjs-patterns` skill (`.agents/skills/clerk-nextjs-patterns/SKILL.md`) and its references (`server-vs-client.md`, `middleware-strategies.md`, `server-actions.md`, `api-routes.md`, `caching-auth.md`). Check the skill before writing or changing Clerk code instead of relying on memory, because Clerk APIs change between versions.

## Setup

- `ClerkProvider` wraps the app in [layout.tsx](/opt/programming/ai/github_copilot_beginner_to_pro/linkshortenerproject/app/layout.tsx). Keep it there.
- [proxy.ts](/opt/programming/ai/github_copilot_beginner_to_pro/linkshortenerproject/proxy.ts) uses a bare `clerkMiddleware()`. Do not add `createRouteMatcher` or route-matching logic there. Protect routes in code instead.

## Protecting resources

- Call `await auth.protect()` (or check `auth()` and return 401/redirect) in every page, Route Handler, and Server Action that needs a signed-in user. Do not rely on the middleware alone.
- Server Actions and Route Handlers must check auth themselves before any mutation or data access.
- In API routes: return `401` when the user is not signed in, and `403` when they are signed in but lack permission.

## Server vs client

- Server Components and Server Actions: `const { userId } = await auth()` from `@clerk/nextjs/server`. The `await` is required.
- Client Components (`"use client"`): `useAuth()` from `@clerk/nextjs`. Never call `auth()` in a Client Component.
- Conditional rendering: use `<Show when="signed-in">` / `<Show when="signed-out">` from `@clerk/nextjs`.

## Cache Components

`cacheComponents` is enabled in [next.config.ts](/opt/programming/ai/github_copilot_beginner_to_pro/linkshortenerproject/next.config.ts).

- Wrap any Server Component that calls `auth()` or `currentUser()`, and any server-rendered `<Show>`, in `<Suspense>`.
- Never call `auth()` inside a `'use cache'` function. Read the user ID outside the cache and pass it in as an argument so cached data is scoped per user.

## Verification

- After changing auth code, run `npx tsc --noEmit` and `npm run lint`.
- Run `npm run build` when changing `proxy.ts`, routing, or Suspense boundaries, since `cacheComponents` build errors only show up at build time.
