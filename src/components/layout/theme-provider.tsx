"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

// React 19 warns when a client component renders an executable <script>.
// The script only needs to run from the server HTML.
const scriptType =
  typeof window === "undefined" ? "text/javascript" : "text/plain";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      scriptProps={{ type: scriptType }}
    >
      {children}
    </NextThemesProvider>
  );
}
