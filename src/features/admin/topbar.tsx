"use client";

import { Download } from "lucide-react";
import { useState } from "react";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { StaffRole } from "@/data/staff";
import { downloadCsv } from "@/features/admin/export";
import { NotificationsBell } from "@/features/admin/notifications-bell";
import { Avatar } from "@/features/admin/primitives";
import { SignOutButton } from "@/features/staff/sign-out-button";

export function AdminTopbar({
  title,
  subtitle,
  staffName,
  role,
  exportName,
  exportRows,
  actions,
}: {
  title: string;
  subtitle?: string;
  staffName?: string;
  role?: StaffRole;
  exportName?: string;
  exportRows?: () => (string | number)[][];
  actions?: React.ReactNode;
}) {
  const [msg, setMsg] = useState<string | null>(null);

  const exportNow = () => {
    const rows =
      exportRows?.() ??
      Array.from(document.querySelectorAll("main table tr")).map((tr) =>
        Array.from(tr.querySelectorAll("th,td")).map((c) =>
          (c as HTMLElement).innerText.replace(/\s+/g, " ").trim(),
        ),
      );
    if (rows.length > 0) {
      const slug =
        exportName ?? title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      downloadCsv(slug, rows);
    }
    setMsg(rows.length > 0 ? "Downloaded" : "No table here");
    window.setTimeout(() => setMsg(null), 1800);
  };

  return (
    <header className="mb-3 rounded-admin-card border border-admin-line/80 bg-admin-surface px-4 py-2.5 shadow-admin-card">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl leading-tight font-semibold tracking-tight sm:text-2xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 text-xs text-admin-muted">{subtitle}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <NotificationsBell />
        </div>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {exportRows && (
            <button
              type="button"
              onClick={exportNow}
              className="flex items-center gap-1.5 rounded-lg border border-admin-line bg-admin-surface-2/70 px-3 py-1.5 text-xs font-medium transition hover:bg-admin-surface-2"
            >
              <Download size={14} aria-hidden="true" />
              {msg ?? "Export"}
            </button>
          )}
          <NotificationsBell />
          <ThemeToggle />
          {staffName && (
            <div className="flex items-center gap-2 rounded-lg border border-admin-line/80 bg-admin-surface-2/60 py-1 pr-2.5 pl-1.5">
              <Avatar name={staffName} size={28} />
              <div className="leading-tight">
                <div className="text-xs font-semibold">{staffName}</div>
                <div className="text-[11px] text-admin-muted">
                  {role === "admin" ? "Admin" : "Front desk"}
                </div>
              </div>
            </div>
          )}
          <SignOutButton />
        </div>
      </div>

      {(actions || exportRows) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 lg:hidden">
          {exportRows && (
            <button
              type="button"
              onClick={exportNow}
              className="flex items-center gap-1.5 rounded-lg border border-admin-line bg-admin-surface-2/70 px-3 py-1.5 text-xs font-medium hover:bg-admin-surface-2"
            >
              <Download size={14} aria-hidden="true" />
              {msg ?? "Export"}
            </button>
          )}
          {actions}
        </div>
      )}
    </header>
  );
}
