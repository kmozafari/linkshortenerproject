import { randomBytes } from "node:crypto";
import { and, desc, eq, gt, isNull, or } from "drizzle-orm";

import { db } from "@/db";
import { type Link, linksTable } from "@/db/schema";

export type LinkFields = {
  originalUrl: string;
  isActive: boolean;
  expiresAt: Date | null;
};

export type LinkMutationResult =
  | { ok: true; link: Link }
  | { ok: false; reason: "slug_taken" | "not_found" };

const GENERATED_SLUG_ATTEMPTS = 5;

function generateSlug() {
  return randomBytes(6).toString("base64url").slice(0, 7);
}

// Postgres unique_violation, surfaced directly or via the driver error's cause
function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  while (current && typeof current === "object") {
    if ((current as { code?: unknown }).code === "23505") return true;
    current = (current as { cause?: unknown }).cause;
  }
  return false;
}

export async function listLinksByUser(userId: string): Promise<Link[]> {
  return db
    .select()
    .from(linksTable)
    .where(eq(linksTable.userId, userId))
    .orderBy(desc(linksTable.createdAt));
}

export async function createLink(
  userId: string,
  fields: LinkFields & { slug: string | null },
): Promise<LinkMutationResult> {
  const attempts = fields.slug ? 1 : GENERATED_SLUG_ATTEMPTS;

  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const [link] = await db
        .insert(linksTable)
        .values({ ...fields, slug: fields.slug ?? generateSlug(), userId })
        .returning();
      return { ok: true, link };
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }

  return { ok: false, reason: "slug_taken" };
}

export async function updateLink(
  userId: string,
  id: number,
  fields: LinkFields & { slug: string },
): Promise<LinkMutationResult> {
  try {
    const [link] = await db
      .update(linksTable)
      .set(fields)
      .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
      .returning();
    return link ? { ok: true, link } : { ok: false, reason: "not_found" };
  } catch (error) {
    if (isUniqueViolation(error)) return { ok: false, reason: "slug_taken" };
    throw error;
  }
}

export async function deleteLink(
  userId: string,
  id: number,
): Promise<{ ok: boolean }> {
  const deleted = await db
    .delete(linksTable)
    .where(and(eq(linksTable.id, id), eq(linksTable.userId, userId)))
    .returning({ id: linksTable.id });
  return { ok: deleted.length > 0 };
}

/** Returns the target URL for an active, non-expired slug, or null. */
export async function getRedirectUrlBySlug(
  slug: string,
): Promise<string | null> {
  const [link] = await db
    .select({ originalUrl: linksTable.originalUrl })
    .from(linksTable)
    .where(
      and(
        eq(linksTable.slug, slug),
        eq(linksTable.isActive, true),
        or(isNull(linksTable.expiresAt), gt(linksTable.expiresAt, new Date())),
      ),
    )
    .limit(1);

  return link?.originalUrl ?? null;
}
