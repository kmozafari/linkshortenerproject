"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus } from "lucide-react";

import { createLinkAction, updateLinkAction } from "@/actions/links";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/components/ui/toast";
import { createLinkSchema } from "@/lib/link-schemas";

export type LinkRow = {
  id: number;
  slug: string;
  originalUrl: string;
  isActive: boolean;
  expiresAt: string | null;
};

type FormErrors = { originalUrl?: string; slug?: string; expiresAt?: string };

function LinkForm({ link, onDone }: { link?: LinkRow; onDone: () => void }) {
  const [originalUrl, setOriginalUrl] = useState(link?.originalUrl ?? "");
  const [slug, setSlug] = useState(link?.slug ?? "");
  const [isActive, setIsActive] = useState(link?.isActive ?? true);
  const [expiresAt, setExpiresAt] = useState(link?.expiresAt?.slice(0, 10) ?? "");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    const values = {
      originalUrl,
      slug,
      isActive,
      expiresAt: expiresAt || null,
    };
    // Same schema as the server; for an edit the slug can't be blank
    const parsed = createLinkSchema.safeParse(values);
    const nextErrors: FormErrors = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FormErrors;
        nextErrors[key] ??= issue.message;
      }
    }
    if (link && !slug.trim()) nextErrors.slug = "Slug is required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !parsed.success) return;

    startTransition(async () => {
      const result = link
        ? await updateLinkAction({ ...parsed.data, id: link.id })
        : await createLinkAction(parsed.data);

      if (result.ok) {
        toast.add({
          title: link ? "Link updated" : "Link created",
          type: "success",
        });
        onDone();
      } else if (result.field === "slug") {
        setErrors({ slug: result.error });
      } else {
        toast.add({ title: result.error, type: "error" });
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.originalUrl}>
          <FieldLabel htmlFor="originalUrl">Destination URL</FieldLabel>
          <Input
            id="originalUrl"
            type="url"
            placeholder="https://example.com/a/very/long/url"
            value={originalUrl}
            onChange={(e) => setOriginalUrl(e.target.value)}
            aria-invalid={!!errors.originalUrl}
            disabled={isPending}
          />
          <FieldError>{errors.originalUrl}</FieldError>
        </Field>
        <Field data-invalid={!!errors.slug}>
          <FieldLabel htmlFor="slug">Slug</FieldLabel>
          <Input
            id="slug"
            placeholder={link ? undefined : "my-link"}
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            aria-invalid={!!errors.slug}
            disabled={isPending}
          />
          {link ? null : (
            <FieldDescription>Leave blank to generate one.</FieldDescription>
          )}
          <FieldError>{errors.slug}</FieldError>
        </Field>
        <Field data-invalid={!!errors.expiresAt}>
          <FieldLabel htmlFor="expiresAt">Expiry date (optional)</FieldLabel>
          <Input
            id="expiresAt"
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            aria-invalid={!!errors.expiresAt}
            disabled={isPending}
          />
          <FieldError>{errors.expiresAt}</FieldError>
        </Field>
        <Field orientation="horizontal" data-disabled={isPending}>
          <FieldLabel htmlFor="isActive">Active</FieldLabel>
          <Switch
            id="isActive"
            checked={isActive}
            onCheckedChange={setIsActive}
            disabled={isPending}
          />
        </Field>
      </FieldGroup>
      <DialogFooter className="mt-6">
        <Button type="submit" disabled={isPending}>
          {isPending ? <Spinner data-icon="inline-start" /> : null}
          {link ? "Save changes" : "Create link"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function LinkFormDialog({ link }: { link?: LinkRow }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {link ? (
        <DialogTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Edit link" />
          }
        >
          <Pencil />
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button />}>
          <Plus data-icon="inline-start" />
          New link
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{link ? "Edit link" : "Create link"}</DialogTitle>
          <DialogDescription>
            {link
              ? "Update where this short link points and how it behaves."
              : "Add a destination URL and optionally pick your own slug."}
          </DialogDescription>
        </DialogHeader>
        <LinkForm link={link} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
