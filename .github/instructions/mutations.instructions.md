---
applyTo: "data/**/*.ts,app/**/*.ts,app/**/*.tsx,components/**/*.tsx,lib/**/*.ts"
---

# Data Mutation Instructions

All data mutations in this app go through Server Actions. Server Actions call helper functions in `data/`, and those helpers wrap Drizzle ORM. Nothing else writes to the database.

## Rules

- Mutate data only through Server Actions. Do not write to the database from Route Handlers, Server Components, Client Components, `useEffect`, or any other place.
- Call Server Actions from Client Components.
- Mark Server Action files with `"use server"` at the top. Keep them in a dedicated `actions/` directory or next to the feature that uses them.
- Server Actions must call helper functions in `data/` to touch the database. Do not import `db` or Drizzle table objects into a Server Action.
- Server Actions must never run raw SQL (`sql`, `db.execute`, template-string SQL) and must never call Drizzle directly (`db.insert`, `db.update`, `db.delete`, `db.select`, relational queries). Put that code in a `data/` helper.
- Helpers in `data/` wrap Drizzle ORM queries using the shared `db` from `@/db` and table definitions from `@/db/schema`. Name them by the action they perform (`createLink`, `updateLinkTitle`, `deleteLink`).

## Strict argument types

- Every Server Action takes strictly typed arguments. Do not use `FormData`, `unknown`, `any`, or `Record<string, unknown>` as an argument type.
- Define each argument as a named TypeScript type or interface, for example `type CreateLinkInput = { url: string; title: string }`.
- Pass plain serializable values from the Client Component: strings, numbers, booleans, and plain objects. Do not pass `FormData`.

## Validation with zod

- Validate every argument a Server Action receives with a zod schema before using it. Use `schema.parse` or `schema.safeParse`, and treat the parsed result as the only trusted value.
- Derive the TypeScript type from the schema with `z.infer<typeof schema>` so the runtime check and the static type stay in sync.
- Put shared zod schemas next to the helpers they validate, or in `lib/` if several actions use them.
- Validate data even when it comes from your own Client Component. Client input is never trusted.

## Authorization

- Check auth inside every Server Action before any mutation. Get the user with `const { userId } = await auth()` from `@clerk/nextjs/server`, and return or throw if `userId` is missing. See [auth.instructions.md](/opt/programming/ai/github_copilot_beginner_to_pro/linkshortenerproject/.github/instructions/auth.instructions.md).
- Pass the verified `userId` into the `data/` helper as an argument. Do not trust a `userId` sent from the client.
- Scope every write to the signed-in user, for example `where` on `userId` for updates and deletes.

## Example shape

```ts
// actions/links.ts
"use server";

import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { createLink } from "@/data/links";

const createLinkSchema = z.object({
  url: z.url(),
  title: z.string().min(1).max(200),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;

export async function createLinkAction(input: CreateLinkInput) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const data = createLinkSchema.parse(input);
  return createLink(userId, data);
}
```

## Client calls

- Call the action from a Client Component inside a function or event handler, for example `onSubmit`, and pass a typed object.
- Use `useTransition` or the action's returned promise to show pending state. After a successful mutation, call `router.refresh()` or `revalidatePath` / `revalidateTag` so Server Components show the new data.

## Verification

- After changing mutation code, run `npx tsc --noEmit` and `npm run lint`.
- Run `npm run build` when adding a new Server Action or changing the `data/` helpers, since `cacheComponents` and `"use server"` errors often only show up at build time.
