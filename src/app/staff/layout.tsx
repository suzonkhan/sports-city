import type { Metadata } from "next";
import { Suspense } from "react";

import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { StaffBar } from "@/features/staff/staff-bar";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function StaffLayout({ children }: LayoutProps<"/staff">) {
  return (
    <>
      <header className="border-b bg-card">
        <div className="mx-auto flex min-h-16 w-full max-w-[100rem] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2">
          <Logo variant="compact" className="h-10 w-auto" />
          <p className="rounded-full border border-dashed px-3 py-1 text-xs font-semibold">
            Staff, demo
          </p>
          <Suspense>
            <StaffBar />
          </Suspense>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[100rem] flex-1 px-4 py-6">
        {children}
      </main>
    </>
  );
}
