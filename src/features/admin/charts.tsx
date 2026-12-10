"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";

import { formatBdt } from "@/lib/format";

export type ColumnDatum = {
  label: string;
  collected: number;
  target: number;
};

/** Dotted column chart (stacked dots), highlighted column with tooltip. */
export function DottedColumns({
  data,
  height = 260,
}: {
  data: ColumnDatum[];
  height?: number;
}) {
  const reduced = useReducedMotion();
  const max = Math.max(...data.map((d) => d.collected), 1);
  const [hover, setHover] = useState<number>(Math.max(0, data.length - 1));
  const dot = 11;
  const gap = 4;
  const rows = Math.floor((height - 40) / (dot + gap));

  return (
    <div className="relative">
      <div className="tnum absolute inset-y-0 left-0 flex flex-col justify-between pb-8 text-[11px] text-admin-muted">
        {[100, 75, 50, 25, 0].map((p) => {
          const val = Math.round((max * p) / 100);
          return (
            <span key={p}>
              {val >= 1000 ? `${Math.round(val / 1000)}k` : val}
            </span>
          );
        })}
      </div>
      <div
        className="ml-10 flex items-end justify-between gap-1.5 pt-16"
        style={{ height: height + 64 }}
      >
        {data.map((d, i) => {
          const n =
            d.collected === 0
              ? 1
              : Math.max(1, Math.round((d.collected / max) * rows));
          const active = i === hover;
          return (
            <div
              key={d.label}
              onMouseEnter={() => setHover(i)}
              className="relative flex h-full flex-1 flex-col items-center justify-end"
            >
              <button
                type="button"
                onFocus={() => setHover(i)}
                onClick={() => setHover(i)}
                aria-label={`${d.label}: ${formatBdt(d.collected)}`}
                className="flex h-full w-full cursor-pointer flex-col items-center justify-end gap-1 rounded-lg"
              >
                <div
                  className="flex flex-col-reverse items-center"
                  style={{ gap }}
                >
                  {Array.from({ length: n }).map((_, k) => (
                    <motion.span
                      key={k}
                      initial={reduced ? false : { opacity: 0, scale: 0.3 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={
                        reduced
                          ? { duration: 0 }
                          : { delay: i * 0.025 + k * 0.01, duration: 0.28 }
                      }
                      className="rounded-full"
                      style={{
                        width: dot,
                        height: dot,
                        background: active
                          ? `color-mix(in srgb, var(--admin-brand) ${50 + (k / n) * 50}%, var(--admin-accent-3))`
                          : "var(--admin-chart-dot)",
                      }}
                    />
                  ))}
                </div>
                <span
                  className={`mt-2 text-[11px] ${active ? "font-semibold text-admin-ink" : "text-admin-muted"}`}
                >
                  {d.label}
                </span>
              </button>
              {active && (
                <div
                  className={`pointer-events-none absolute top-0 z-10 rounded-2xl border border-admin-line bg-admin-surface px-3.5 py-2 text-xs whitespace-nowrap shadow-admin-pop ${
                    i > data.length - 3
                      ? "right-0"
                      : i < 2
                        ? "left-0"
                        : "left-1/2 -translate-x-1/2"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-admin-brand" />
                    <span className="text-admin-muted">Collected</span>
                    <b className="tnum text-admin-ink">
                      {formatBdt(d.collected)}
                    </b>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="size-2 rounded-full bg-admin-accent-2" />
                    <span className="text-admin-muted">Projected</span>
                    <b className="tnum text-admin-ink">{formatBdt(d.target)}</b>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Segmented half-circle gauge. */
export function RadialGauge({
  value,
  total,
  label,
  segments = 28,
  compact = false,
}: {
  value: number;
  total: number;
  label: string;
  segments?: number;
  compact?: boolean;
}) {
  const reduced = useReducedMotion();
  const pct = total > 0 ? value / total : 0;
  const filled = Math.round(pct * segments);
  const cx = 170;
  const cy = 160;
  const r1 = 92;
  const r2 = 150;

  return (
    <div
      className={`relative mx-auto w-full ${compact ? "max-w-[248px]" : "max-w-[340px]"}`}
    >
      <svg viewBox="0 0 340 180" className="w-full" aria-hidden="true">
        <defs>
          <linearGradient id="admin-gauge-fill" x1="0" x2="1">
            <stop offset="0" stopColor="var(--admin-brand)" />
            <stop offset="1" stopColor="var(--admin-accent-2)" />
          </linearGradient>
        </defs>
        {Array.from({ length: segments }).map((_, i) => {
          const a = Math.PI - (i / (segments - 1)) * Math.PI;
          const lenGrow =
            0.72 + 0.28 * Math.sin((i / (segments - 1)) * Math.PI);
          const rr2 = r1 + (r2 - r1) * lenGrow;
          const r2d = (n: number) => Math.round(n * 100) / 100;
          const x1 = r2d(cx + Math.cos(a) * r1);
          const y1 = r2d(cy - Math.sin(a) * r1);
          const x2 = r2d(cx + Math.cos(a) * rr2);
          const y2 = r2d(cy - Math.sin(a) * rr2);
          const on = i < filled;
          return (
            <motion.line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              strokeWidth={9}
              strokeLinecap="round"
              stroke={on ? "url(#admin-gauge-fill)" : "var(--admin-surface-2)"}
              initial={reduced ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={
                reduced ? { duration: 0 } : { delay: i * 0.02, duration: 0.3 }
              }
            />
          );
        })}
      </svg>
      <div className="absolute inset-x-0 bottom-1 text-center">
        <div
          className={`tnum leading-none font-light ${compact ? "text-4xl" : "text-5xl"}`}
        >
          {value}
        </div>
        <div
          className={`mt-1 text-admin-muted ${compact ? "text-xs" : "text-sm"}`}
        >
          {label}
        </div>
      </div>
    </div>
  );
}

/** Hatch bars (hourly slot demand). */
export function HatchBars({
  data,
  labels,
  highlight,
}: {
  data: number[];
  labels: string[];
  highlight: number;
}) {
  const reduced = useReducedMotion();
  const max = Math.max(...data, 1);
  return (
    <div className="flex h-[200px] items-end gap-1.5">
      {data.map((v, i) => {
        const on = i === highlight;
        const pct = Math.max(4, Math.round((v / max) * 100));
        return (
          <div
            key={i}
            className="group relative flex h-full flex-1 flex-col justify-end"
          >
            <div className="absolute inset-0 rounded-full bg-admin-surface-2/70" />
            <motion.div
              initial={reduced ? false : { height: 0 }}
              whileInView={{ height: `${pct}%` }}
              viewport={{ once: true }}
              transition={
                reduced
                  ? { duration: 0 }
                  : {
                      delay: i * 0.02,
                      duration: 0.55,
                      ease: [0.2, 0.8, 0.2, 1],
                    }
              }
              className="relative rounded-full"
              style={{
                height: reduced ? `${pct}%` : undefined,
                background: on
                  ? "linear-gradient(180deg, var(--admin-accent-3), var(--admin-brand))"
                  : "repeating-linear-gradient(135deg, var(--admin-chart-dot) 0 3px, transparent 3px 7px), var(--admin-brand-soft)",
              }}
            />
            {on && (
              <span className="tnum absolute -top-8 left-1/2 -translate-x-1/2 rounded-lg border border-admin-line bg-admin-surface px-2 py-0.5 text-xs font-semibold shadow-admin-card">
                {v}
              </span>
            )}
            {labels[i] && (
              <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] whitespace-nowrap text-admin-muted">
                {labels[i]}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function OccupancyBar({
  name,
  filled,
  total,
  accent,
  compact = false,
}: {
  name: string;
  filled: number;
  total: number;
  accent: string;
  compact?: boolean;
}) {
  const reduced = useReducedMotion();
  const pct = total > 0 ? Math.round((filled / total) * 100) : 0;
  return (
    <div>
      <div
        className={`flex items-baseline justify-between gap-2 ${compact ? "mb-1 text-xs" : "mb-1.5 text-sm"}`}
      >
        <span className="truncate font-medium">{name}</span>
        <span className="tnum shrink-0 text-admin-muted">
          <b className="text-admin-ink">{filled}</b> / {total}
        </span>
      </div>
      <div
        className={`overflow-hidden rounded-full bg-admin-surface-2 ${compact ? "h-2" : "h-2.5"}`}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ background: accent, width: reduced ? `${pct}%` : undefined }}
          initial={reduced ? false : { width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }
          }
        />
      </div>
    </div>
  );
}
