import { z } from "zod";

// Slugs that would collide with app routes
const RESERVED_SLUGS = new Set(["dashboard", "api", "sign-in", "sign-up"]);

const originalUrlSchema = z
  .string()
  .trim()
  .max(2048, "URL is too long")
  .pipe(z.url({ protocol: /^https?$/, message: "Enter a valid http(s) URL" }));

const slugSchema = z
  .string()
  .trim()
  .regex(
    /^[a-zA-Z0-9_-]{3,64}$/,
    "Use 3-64 letters, numbers, hyphens or underscores",
  )
  .refine((slug) => !RESERVED_SLUGS.has(slug.toLowerCase()), "Slug is reserved");

// "YYYY-MM-DD" from a date input, or null for no expiry
const expiresAtSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date")
  .refine((value) => !Number.isNaN(Date.parse(value)), "Enter a valid date")
  .nullable();

export const createLinkSchema = z.object({
  originalUrl: originalUrlSchema,
  // Empty string means "generate one for me"
  slug: z.union([z.literal(""), slugSchema]),
  isActive: z.boolean(),
  expiresAt: expiresAtSchema,
});

export const updateLinkSchema = z.object({
  id: z.number().int().positive(),
  originalUrl: originalUrlSchema,
  slug: slugSchema,
  isActive: z.boolean(),
  expiresAt: expiresAtSchema,
});

export const deleteLinkSchema = z.object({
  id: z.number().int().positive(),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
export type UpdateLinkInput = z.infer<typeof updateLinkSchema>;
export type DeleteLinkInput = z.infer<typeof deleteLinkSchema>;

// Lookup-side schemas for the redirect handler. Deliberately lenient on the
// slug (only length-bound to the column) so existing links always resolve.
export const redirectSlugSchema = z.string().min(1).max(64);
export const redirectUrlSchema = z.url({ protocol: /^https?$/ });
