"use client";

import {
  Ban,
  Bell,
  Check,
  CheckCheck,
  Clock,
  CreditCard,
  ShieldAlert,
  Undo2,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState } from "react";

import type { AdminNotification } from "@/features/admin/notifications";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "abg-admin-read-notifications";

const NotificationsContext = createContext<AdminNotification[]>([]);

export function AdminNotificationsProvider({
  items,
  children,
}: {
  items: AdminNotification[];
  children: React.ReactNode;
}) {
  return (
    <NotificationsContext.Provider value={items}>
      {children}
    </NotificationsContext.Provider>
  );
}

const iconFor = {
  hold: { Icon: Clock, chip: "bg-status-pending-bg text-status-pending" },
  "walk-in": { Icon: Wallet, chip: "bg-status-paid-bg text-status-paid" },
  online: {
    Icon: CreditCard,
    chip: "bg-status-reserved-bg text-status-reserved",
  },
  cancel: {
    Icon: Undo2,
    chip: "bg-status-cancelled-bg text-status-cancelled",
  },
  block: {
    Icon: Ban,
    chip: "bg-status-cancelled-bg text-status-cancelled",
  },
  closure: {
    Icon: ShieldAlert,
    chip: "bg-status-cancelled-bg text-status-cancelled",
  },
} as const;

/** Bell button with unread badge and interactive notifications popover. */
export function NotificationsBell() {
  const items = useContext(NotificationsContext);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [readIds, setReadIds] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (Array.isArray(parsed)) setReadIds(parsed);
      }
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }, []);

  const persistRead = (next: string[]) => {
    setReadIds(next);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors.
    }
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const readSet = new Set(readIds);
  const unreadCount = items.filter((item) => !readSet.has(item.id)).length;
  const visible =
    tab === "unread" ? items.filter((item) => !readSet.has(item.id)) : items;

  const markRead = (id: string) => {
    if (readSet.has(id)) return;
    persistRead([...readIds, id]);
  };

  const markAllRead = () => {
    const merged = Array.from(
      new Set([...readIds, ...items.map((item) => item.id)]),
    );
    persistRead(merged);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : "Notifications"
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "grid size-9 place-items-center rounded-lg border transition",
          open
            ? "border-admin-brand bg-admin-brand-soft text-admin-ink"
            : "border-admin-line bg-admin-surface-2/70 text-admin-ink hover:bg-admin-surface-2",
        )}
      >
        <Bell size={16} aria-hidden="true" />
      </button>
      {unreadCount > 0 && (
        <span
          aria-hidden="true"
          className="tnum pointer-events-none absolute -top-1 -right-1 grid min-w-4 place-items-center rounded-full bg-admin-brand px-1 text-[10px] leading-4 font-bold text-admin-brand-ink"
        >
          {unreadCount > 9 ? "9+" : unreadCount}
        </span>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-24px)] overflow-hidden rounded-xl border border-admin-line bg-admin-surface text-admin-ink shadow-admin-pop sm:w-96"
        >
          <div className="flex items-center justify-between gap-2 border-b border-admin-line/80 px-3.5 py-2.5">
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="text-sm font-semibold">Notifications</span>
              {unreadCount > 0 && (
                <span className="tnum rounded-md bg-admin-brand-soft px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-admin-ink">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {(["all", "unread"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={tab === mode}
                  onClick={() => setTab(mode)}
                  className={cn(
                    "rounded-md px-2 py-1 text-xs font-semibold capitalize transition",
                    tab === mode
                      ? "bg-admin-nav-active text-admin-nav-active-ink"
                      : "text-admin-muted hover:bg-admin-surface-2 hover:text-admin-ink",
                  )}
                >
                  {mode}
                </button>
              ))}
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="ml-0.5 inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold whitespace-nowrap text-admin-brand hover:bg-admin-brand-soft"
                >
                  <CheckCheck size={13} aria-hidden="true" />
                  Mark all read
                </button>
              )}
            </div>
          </div>

          <div className="scroll-thin max-h-80 divide-y divide-admin-line/60 overflow-y-auto">
            {visible.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-1.5 px-4 py-8 text-center">
                <Check
                  size={18}
                  aria-hidden="true"
                  className="text-status-paid"
                />
                <p className="text-sm font-medium text-admin-ink">
                  You&apos;re all caught up
                </p>
                <p className="text-xs text-admin-muted">
                  {tab === "unread" && items.length > 0
                    ? "No unread notifications left."
                    : "New bookings, holds, and blocks will appear here."}
                </p>
              </div>
            ) : (
              visible.map((item) => {
                const unread = !readSet.has(item.id);
                const { Icon, chip } = iconFor[item.kind];
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-start gap-2.5 px-3.5 py-2.5 transition-colors hover:bg-admin-surface-2/60",
                      unread && "bg-admin-brand-soft/25",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg",
                        chip,
                      )}
                    >
                      <Icon size={15} aria-hidden="true" />
                    </span>
                    <Link
                      href={item.href}
                      onClick={() => {
                        markRead(item.id);
                        setOpen(false);
                      }}
                      className="min-w-0 flex-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-admin-ink">
                          {item.title}
                        </span>
                        <span className="tnum shrink-0 text-[11px] text-admin-muted">
                          {item.when}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-admin-muted">
                        {item.detail}
                      </p>
                    </Link>
                    {unread && (
                      <button
                        type="button"
                        aria-label={`Mark "${item.title}" as read`}
                        onClick={() => markRead(item.id)}
                        className="mt-1 grid size-5 shrink-0 place-items-center rounded-md text-admin-brand hover:bg-admin-brand-soft"
                      >
                        <span className="size-2 rounded-full bg-admin-brand" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
