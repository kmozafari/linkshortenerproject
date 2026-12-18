"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

import { createLink, deleteLink, updateLink } from "@/data/links";
import {
  type CreateLinkInput,
  type DeleteLinkInput,
  type UpdateLinkInput,
  createLinkSchema,
  deleteLinkSchema,
  updateLinkSchema,
} from "@/lib/link-schemas";

export type LinkActionResult =
  | { ok: true }
  | { ok: false; error: string; field?: "slug" };

const UNAUTHORIZED: LinkActionResult = { ok: false, error: "Unauthorized" };
const SLUG_TAKEN: LinkActionResult = {
  ok: false,
  error: "That slug is already taken",
  field: "slug",
};

// Date input values are treated as end-of-day UTC
function toExpiryDate(value: string | null) {
  return value ? new Date(`${value}T23:59:59.999Z`) : null;
}

export async function createLinkAction(
  input: CreateLinkInput,
): Promise<LinkActionResult> {
  const { userId } = await auth();
  if (!userId) return UNAUTHORIZED;

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid input" };
  const { slug, expiresAt, ...rest } = parsed.data;

  const result = await createLink(userId, {
    ...rest,
    slug: slug || null,
    expiresAt: toExpiryDate(expiresAt),
  });
  if (!result.ok) return SLUG_TAKEN;

  revalidatePath("/dashboard");
  return { ok: true };
}

export async function updateLinkAction(
  input: UpdateLinkInput,
): Promise<LinkActionResult> {
  const { userId } = await auth();
  if (!userId) return UNAUTHORIZED;

  const parsed = updateLinkSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid input" };
  const { id, expiresAt, ...rest } = parsed.data;

  const result = await updateLink(userId, id, {
    ...rest,
    expiresAt: toExpiryDate(expiresAt),
  });
  if (!result.ok) {
    return result.reason === "slug_taken"
      ? SLUG_TAKEN
      : { ok: false, error: "Link not found" };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteLinkAction(
  input: DeleteLinkInput,
): Promise<LinkActionResult> {
  const { userId } = await auth();
  if (!userId) return UNAUTHORIZED;

  const parsed = deleteLinkSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid input" };

  const result = await deleteLink(userId, parsed.data.id);
  if (!result.ok) return { ok: false, error: "Link not found" };

  revalidatePath("/dashboard");
  return { ok: true };
}
