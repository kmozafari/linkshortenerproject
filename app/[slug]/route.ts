import { NextResponse, type NextRequest } from "next/server";
import { getRedirectUrlBySlug } from "@/data/links";
import { redirectSlugSchema, redirectUrlSchema } from "@/lib/link-schemas";

const notFound = () => new NextResponse("Link not found", { status: 404 });

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/[slug]">,
) {
  const params = await ctx.params;

  const slug = redirectSlugSchema.safeParse(params.slug);
  if (!slug.success) return notFound();

  const targetUrl = await getRedirectUrlBySlug(slug.data);
  if (!targetUrl) return notFound();

  const destination = redirectUrlSchema.safeParse(targetUrl);
  if (!destination.success) return notFound();

  // 302 so browsers don't cache it; links can be edited, disabled or expire
  return NextResponse.redirect(destination.data, 302);
}
