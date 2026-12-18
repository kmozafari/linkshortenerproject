import { z } from "zod";

// Matches the `slug` varchar(64) column
export const slugSchema = z.string().min(1).max(64);

// Only web URLs are valid redirect targets (blocks javascript:, data:, etc.)
export const redirectUrlSchema = z.url({ protocol: /^https?$/ });
