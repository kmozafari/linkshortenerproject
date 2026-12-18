import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { Link2 } from "lucide-react";

import { DeleteLinkDialog } from "@/components/links/delete-link-dialog";
import { LinkFormDialog } from "@/components/links/link-form-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listLinksByUser } from "@/data/links";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

function isExpired(expiresAt: Date | null) {
  return !!expiresAt && expiresAt.getTime() < Date.now();
}

function LinksSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
}

async function LinksList() {
  const { userId } = await auth.protect();
  const links = await listLinksByUser(userId);

  if (links.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Link2 />
          </EmptyMedia>
          <EmptyTitle>No links yet</EmptyTitle>
          <EmptyDescription>
            Create your first short link to see it here.
          </EmptyDescription>
        </EmptyHeader>
        <LinkFormDialog />
      </Empty>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Short link</TableHead>
          <TableHead>Destination</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Expires</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {links.map((link) => {
          const expired = isExpired(link.expiresAt);
          return (
            <TableRow key={link.id}>
              <TableCell className="font-medium">/{link.slug}</TableCell>
              <TableCell className="max-w-xs">
                <a
                  href={link.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate text-muted-foreground hover:underline"
                  title={link.originalUrl}
                >
                  {link.originalUrl}
                </a>
              </TableCell>
              <TableCell>
                {expired ? (
                  <Badge variant="destructive">Expired</Badge>
                ) : link.isActive ? (
                  <Badge>Active</Badge>
                ) : (
                  <Badge variant="secondary">Inactive</Badge>
                )}
              </TableCell>
              <TableCell>
                {link.expiresAt ? dateFormat.format(link.expiresAt) : "Never"}
              </TableCell>
              <TableCell>{dateFormat.format(link.createdAt)}</TableCell>
              <TableCell className="text-right">
                <LinkFormDialog
                  link={{
                    id: link.id,
                    slug: link.slug,
                    originalUrl: link.originalUrl,
                    isActive: link.isActive,
                    expiresAt: link.expiresAt?.toISOString() ?? null,
                  }}
                />
                <DeleteLinkDialog id={link.id} slug={link.slug} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Your links</h1>
          <p className="text-muted-foreground">
            Create, edit and delete your short links.
          </p>
        </div>
        <LinkFormDialog />
      </div>
      <Suspense fallback={<LinksSkeleton />}>
        <LinksList />
      </Suspense>
    </main>
  );
}
