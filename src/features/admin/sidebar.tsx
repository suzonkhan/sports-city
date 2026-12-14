"use client";

import {
  Banknote,
  BarChart3,
  Box,
  CalendarRange,
  ChevronDown,
  ChevronsLeft,
  Globe,
  LayoutDashboard,
  Search,
  ShieldBan,
  Trophy,
  Users,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { StaffRole } from "@/data/staff";
import { Avatar } from "@/features/admin/primitives";
import { SignOutButton } from "@/features/staff/sign-out-button";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
  badge?: number;
};

function activeHref(path: string, items: NavItem[]) {
  return items
    .map((i) => i.href)
    .filter((h) =>
      h === "/admin"
        ? path === "/admin"
        : path === h || path.startsWith(h + "/"),
    )
    .sort((a, b) => b.length - a.length)[0];
}

export function AdminSidebar({
  staffName,
  role,
  closuresCount,
}: {
  staffName: string;
  role: StaffRole;
  closuresCount: number;
}) {
  const path = usePathname();
  const reduced = useReducedMotion();
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    Desk: true,
    Admin: true,
    Previews: true,
  });

  const home: NavItem = {
    href: "/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
  };

  const groups: { label: string; items: NavItem[] }[] = [
    {
      label: "Desk",
      items: [
        { href: "/admin/venue", label: "Live Venue", icon: Box },
        { href: "/admin/schedule", label: "Schedule", icon: CalendarRange },
        { href: "/admin/lookup", label: "Booking list", icon: Search },
      ],
    },
    {
      label: "Admin",
      items: [
        {
          href: "/admin/closures",
          label: "Closures",
          icon: ShieldBan,
          adminOnly: true,
          badge: closuresCount,
        },
        {
          href: "/admin/stadium",
          label: "Cricket stadium",
          icon: Trophy,
          adminOnly: true,
        },
        {
          href: "/admin/prices",
          label: "Prices",
          icon: Banknote,
          adminOnly: true,
        },
        {
          href: "/admin/reports",
          label: "Reports",
          icon: BarChart3,
          adminOnly: true,
        },
        {
          href: "/admin/accounts",
          label: "Accounts",
          icon: Users,
          adminOnly: true,
        },
      ],
    },
    {
      label: "Previews",
      items: [{ href: "/", label: "Booking website", icon: Globe }],
    },
  ];

  const visibleGroups = groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => !item.adminOnly || role === "admin"),
    }))
    .filter((group) => group.items.length > 0);

  const allItems = [home, ...visibleGroups.flatMap((g) => g.items)];
  const current = activeHref(path, allItems);

  const renderBadge = (n?: number) =>
    n && n > 0 ? (
      <span className="tnum rounded-full bg-status-pending-bg px-1.5 text-[10px] leading-[18px] font-semibold text-status-pending">
        {n}
      </span>
    ) : null;

  const renderLink = (item: NavItem) => {
    const active = current === item.href;
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        title={item.badge ? `${item.label} (${item.badge})` : item.label}
        className={cn(
          "relative my-0.5 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          active
            ? "text-admin-nav-active-ink"
            : "text-admin-ink/80 hover:bg-admin-surface-2 hover:text-admin-ink",
          collapsed && "justify-center",
        )}
      >
        {active && (
          <motion.span
            layoutId={reduced ? undefined : "admin-nav-active"}
            className="absolute inset-0 rounded-lg bg-admin-nav-active"
            transition={
              reduced
                ? { duration: 0 }
                : { type: "spring", stiffness: 420, damping: 36 }
            }
          />
        )}
        <Icon
          size={19}
          strokeWidth={1.75}
          className="relative shrink-0"
          aria-hidden="true"
        />
        {!collapsed && <span className="relative flex-1">{item.label}</span>}
        {item.badge ? (
          <span className={collapsed ? "absolute top-0.5 right-1" : "relative"}>
            {renderBadge(item.badge)}
          </span>
        ) : null}
      </Link>
    );
  };

  return (
    <>
      {/* Desktop sticky sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-admin-line/80 bg-admin-surface/80 backdrop-blur-xl transition-[width] duration-300 lg:flex",
          collapsed ? "w-[72px]" : "w-[232px]",
        )}
      >
        <div className="flex items-center gap-2.5 px-4 pt-4 pb-3">
          <Logo variant="compact" className="h-9 w-auto shrink-0" />
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <div className="truncate text-sm font-semibold tracking-tight">
                Admin portal
              </div>
              <div className="truncate text-xs text-admin-muted">
                Sports City · Dhaka
              </div>
            </div>
          )}
        </div>

        <nav
          aria-label="Admin"
          className="scroll-thin flex-1 overflow-y-auto px-3 pb-4"
        >
          {renderLink(home)}
          {visibleGroups.map((group) => {
            const open = collapsed || (openGroups[group.label] ?? true);
            return (
              <div key={group.label} className="mt-3">
                {!collapsed && (
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() =>
                      setOpenGroups((prev) => ({
                        ...prev,
                        [group.label]: !open,
                      }))
                    }
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-[11px] font-medium tracking-[0.12em] text-admin-muted uppercase hover:bg-admin-surface-2 hover:text-admin-ink"
                  >
                    <span className="flex-1 text-left">{group.label}</span>
                    <ChevronDown
                      size={14}
                      aria-hidden="true"
                      className={cn(
                        "transition-transform",
                        !open && "-rotate-90",
                      )}
                    />
                  </button>
                )}
                {open && group.items.map(renderLink)}
              </div>
            );
          })}
        </nav>

        <div className="border-t border-admin-line/70 p-3">
          {!collapsed && (
            <div className="mb-2 flex items-center gap-2 rounded-lg bg-admin-surface-2/70 px-2.5 py-2">
              <Avatar name={staffName} size={32} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold">
                  {staffName}
                </div>
                <div className="text-[11px] text-admin-muted">
                  {role === "admin" ? "Admin · demo" : "Front desk · demo"}
                </div>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-admin-line py-1.5 text-xs text-admin-muted hover:bg-admin-surface-2 hover:text-admin-ink"
          >
            <ChevronsLeft
              size={16}
              aria-hidden="true"
              className={collapsed ? "rotate-180" : ""}
            />
            {!collapsed && "Collapse"}
          </button>
        </div>
      </aside>

      {/* Mobile / tablet header bar */}
      <header className="border-b border-admin-line/80 bg-admin-surface/90 backdrop-blur-xl lg:hidden">
        <div className="flex flex-wrap items-center gap-3 px-4 py-3">
          <Logo variant="compact" className="h-8 w-auto" />
          <span className="rounded-full border border-dashed border-admin-line px-2.5 py-0.5 text-xs font-semibold text-admin-muted">
            Admin, demo
          </span>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs font-semibold">{staffName}</span>
            <ThemeToggle />
            <SignOutButton />
          </div>
        </div>
        <nav
          aria-label="Admin"
          className="scroll-thin flex gap-1.5 overflow-x-auto px-4 pb-3"
        >
          {allItems.map((item) => {
            const active = current === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors",
                  active
                    ? "bg-admin-nav-active text-admin-nav-active-ink"
                    : "bg-admin-surface-2 text-admin-ink hover:bg-admin-line/60",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
    </>
  );
}
