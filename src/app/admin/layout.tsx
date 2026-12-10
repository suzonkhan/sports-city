import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminShell } from "@/features/admin/admin-shell";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense
      fallback={
        <div className="admin-shell min-h-dvh p-6">
          <p role="status">Loading…</p>
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
