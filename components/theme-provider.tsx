"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

// next-themes is a client-only library, so it needs a thin client wrapper to be used from the server layout.
export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
