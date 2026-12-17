---
applyTo: "app/**/*.tsx,components/**/*.tsx"
---

# UI Instructions

All UI in this app is built with shadcn/ui components. Follow the `shadcn` skill (`.agents/skills/shadcn`) for up-to-date APIs and rules.

## Project context

- Style: `base-nova`, primitive library `base` (Base UI, not Radix). Use `render={<X />}` for triggers and wrappers, never `asChild`.
- Icons: `lucide-react` only.
- Aliases: components at `@/components`, shadcn UI at `@/components/ui`, utilities at `@/lib/utils`.
- Installed components are listed in `components.json` and `components/ui/`. Run `npx shadcn@latest info` to refresh.

## Building UI

- Use shadcn components for every UI element: buttons, inputs, forms, cards, dialogs, menus, tables, alerts, empty states, loading states, and so on. Do not hand-write raw `<button>`, `<input>`, `<select>`, `<table>`, or styled `div`s when a shadcn component exists.
- Before writing UI, check whether a component exists:
  1. `npx shadcn@latest search` to find it in the registry.
  2. `npx shadcn@latest docs <component>` and fetch the returned URLs for the API and examples.
- Add missing components with `npx shadcn@latest add <component>`. Import only components that are already installed in `components/ui/`.
- Use composition as documented: `FieldGroup`/`Field` for forms, `Card` with `CardHeader`/`CardTitle`/`CardContent`/`CardFooter`, items inside their groups (`SelectItem` in `SelectGroup`), and `DialogTitle` (or `SheetTitle`/`DrawerTitle`) in every overlay.
- Use `Alert` for callouts, `Empty` for empty states, `Skeleton` for loading placeholders, `Badge` for tags and status labels, and `Separator` instead of `<hr>`.
- Use `Spinner` with `disabled` for pending buttons. `Button` has no `isPending` or `isLoading` prop.
- Use `toast` from the shadcn `toast` component (`toast.add()`) for notifications in this Base UI project.

## Custom components

- Do not create custom components unless absolutely necessary. Prefer composing existing shadcn components, and use built-in variants and sizes (`variant="outline"`, `size="sm"`) before custom styling.
- If a custom component is truly required, compose it from shadcn primitives and place it under `components/` (not `components/ui/`). Keep it small and explain in the code why no shadcn component fits.
- Never edit files in `components/ui/` by hand for feature work. To change a shadcn component, use `npx shadcn@latest add <component> --dry-run` and `--diff` to review changes first. Do not use `--overwrite` without explicit user approval.

## Styling

- Use `className` only for layout (spacing, sizing, positioning), not to override component colors or typography.
- Use semantic color tokens (`bg-primary`, `text-muted-foreground`, `bg-background`). Do not use raw colors such as `bg-blue-500` or manual `dark:` color overrides.
- Use `gap-*` with `flex` or `grid` instead of `space-x-*` or `space-y-*`.
- Use `size-*` when width and height are equal.
- Use `truncate` for single-line text overflow.
- Use `cn()` from `@/lib/utils` for conditional classes.
- Do not add `z-index` to overlay components such as Dialog, Sheet, or Popover.
- Icons inside `Button` use `data-icon="inline-start"` or `data-icon="inline-end"`. Do not add sizing classes (`size-4`, `w-4 h-4`) to icons inside shadcn components.

## Forms

- Use `FieldGroup` and `Field`, not `div` with `space-y-*` or `grid gap-*`.
- Put validation state on `Field` with `data-invalid` and on the control with `aria-invalid`. For disabled state, use `data-disabled` on `Field` and `disabled` on the control.
- Use `InputGroupInput` or `InputGroupTextarea` inside `InputGroup`. Use `InputGroupAddon` for buttons or icons inside inputs.
- Use `ToggleGroup` for 2–7 mutually exclusive options. Use `FieldSet` with `FieldLegend` to group related checkboxes or radios.

## Next.js and React

- Add `"use client"` to any component that uses hooks, event handlers, or browser APIs. Keep components as Server Components otherwise.

## Verification

- After changing UI code, run `npx tsc --noEmit` and `npm run lint`. Run `npm run build` when changes affect routing or the build.
