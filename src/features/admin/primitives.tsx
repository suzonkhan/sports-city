"use client";

import { ArrowUpRight, MoreHorizontal } from "lucide-react";
import { animate, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export function AdminCard({
  className = "",
  children,
  lift = true,
}: {
  className?: string;
  children: React.ReactNode;
  lift?: boolean;
}) {
  return (
    <section
      className={cn(
        "relative rounded-admin-card bg-admin-surface shadow-admin-card",
        lift && "card-lift",
        className,
      )}
      style={{ padding: "var(--admin-pad)" }}
    >
      {children}
    </section>
  );
}

export function AdminCountUp({
  to,
  prefix = "",
  suffix = "",
  duration = 0.9,
}: {
  to: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || reduced) return;
    const controls = animate(0, to, {
      duration,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (x) => {
        node.textContent = `${prefix}${Math.round(x).toLocaleString("en-US")}${suffix}`;
      },
    });
    return () => {
      controls.stop();
      node.textContent = `${prefix}${to.toLocaleString("en-US")}${suffix}`;
    };
  }, [to, prefix, suffix, duration, reduced]);

  return (
    <span ref={ref}>
      {prefix}
      {to.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

export function ArrowLink({
  href,
  label,
  glass = false,
}: {
  href: string;
  label: string;
  glass?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full border transition hover:scale-105 active:scale-95",
        glass
          ? "border-stage-foreground/30 bg-stage-foreground/15 text-stage-foreground backdrop-blur hover:bg-stage-foreground/25"
          : "border-admin-line bg-admin-surface text-admin-ink hover:bg-admin-surface-2",
      )}
    >
      <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden="true" />
    </Link>
  );
}

export type MenuItem = {
  label: string;
  href?: string;
  onClick?: () => void;
  active?: boolean;
};

export function ActionMenu({
  items,
  label = "More",
  text,
}: {
  items: MenuItem[];
  label?: string;
  text?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);
  const row =
    "block w-full whitespace-nowrap px-4 py-2.5 text-left text-sm text-admin-ink hover:bg-admin-surface-2";
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={text ? `${label}: ${text}` : label}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "rounded-full border border-admin-line bg-admin-surface text-admin-ink hover:bg-admin-surface-2",
          text
            ? "px-4 py-2 text-sm font-medium whitespace-nowrap"
            : "grid size-10 place-items-center",
        )}
      >
        {text ? (
          `${text} ▾`
        ) : (
          <MoreHorizontal size={18} strokeWidth={1.75} aria-hidden="true" />
        )}
      </button>
      {open && (
        <div className="absolute top-12 right-0 z-30 min-w-[190px] overflow-hidden rounded-2xl bg-admin-surface py-1 shadow-admin-pop ring-1 ring-admin-line">
          {items.map((item) =>
            item.href ? (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className={row}
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={item.label}
                type="button"
                className={cn(row, item.active && "font-semibold")}
                onClick={() => {
                  item.onClick?.();
                  setOpen(false);
                }}
              >
                {item.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

export function DeltaPill({
  value,
  good = true,
  onHero = false,
}: {
  value: string;
  good?: boolean;
  onHero?: boolean;
}) {
  if (onHero) {
    return (
      <span className="tnum rounded-full bg-stage-foreground/20 px-2.5 py-0.5 text-xs font-medium text-stage-foreground backdrop-blur">
        {value}
      </span>
    );
  }
  return (
    <span
      className={cn(
        "tnum rounded-full px-2.5 py-0.5 text-xs font-medium",
        good
          ? "bg-status-paid-bg text-status-paid"
          : "bg-status-cancelled-bg text-status-cancelled",
      )}
    >
      {value}
    </span>
  );
}

export function StatusChip({
  tone,
  children,
}: {
  tone: "paid" | "pending" | "cancelled" | "reserved" | "neutral";
  children: React.ReactNode;
}) {
  const map = {
    paid: "bg-status-paid-bg text-status-paid",
    pending: "bg-status-pending-bg text-status-pending",
    cancelled: "bg-status-cancelled-bg text-status-cancelled",
    reserved: "bg-status-reserved-bg text-status-reserved",
    neutral: "bg-admin-surface-2 text-admin-muted",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-admin-chip px-2.5 py-1 text-xs font-medium",
        map[tone],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {children}
    </span>
  );
}

export function PillTabs({
  tabs,
  active,
  onChange,
  id,
  label = "Dashboard views",
}: {
  tabs: string[];
  active: string;
  onChange?: (t: string) => void;
  id: string;
  label?: string;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label={label}>
      {tabs.map((t) => {
        const on = t === active;
        return (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange?.(t)}
            className={cn(
              "relative rounded-full px-5 py-2 text-sm font-medium transition-colors",
              on
                ? "text-admin-nav-active-ink"
                : "bg-admin-surface text-admin-ink shadow-admin-card hover:bg-admin-surface-2",
            )}
          >
            {on && (
              <motion.span
                layoutId={`pill-${id}`}
                className="absolute inset-0 rounded-full bg-admin-nav-active"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{t}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Avatar({ name, size = 38 }: { name: string; size?: number }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full bg-brand font-semibold text-brand-foreground"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.36),
      }}
    >
      {initials || "A"}
    </span>
  );
}

export function SectionTitle({
  children,
  action,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-[22px] font-medium tracking-tight">{children}</h2>
      {action}
    </div>
  );
}
