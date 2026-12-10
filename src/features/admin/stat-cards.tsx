"use client";

import {
  AdminCard,
  AdminCountUp,
  ArrowLink,
  DeltaPill,
} from "@/features/admin/primitives";

function smooth(points: number[], w: number, h: number) {
  if (points.length < 2) return `M0 ${h / 2} L${w} ${h / 2}`;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const xs = points.map((_, i) => (i / (points.length - 1)) * w);
  const ys = points.map(
    (p) => h - 12 - ((p - min) / (max - min || 1)) * (h - 40),
  );
  let d = `M${xs[0]} ${ys[0]}`;
  for (let i = 1; i < xs.length; i++) {
    const cx = (xs[i - 1] + xs[i]) / 2;
    d += ` C${cx} ${ys[i - 1]}, ${cx} ${ys[i]}, ${xs[i]} ${ys[i]}`;
  }
  return d;
}

export function HeroStat({
  label,
  value,
  prefix = "",
  suffix = "",
  delta,
  note,
  sparkline,
  href,
}: {
  href?: string;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  delta: string;
  note: string;
  sparkline?: number[];
}) {
  return (
    <section
      className="hero-wave card-lift relative flex min-h-[230px] flex-col justify-between overflow-hidden rounded-admin-card text-[var(--admin-hero-ink)]"
      style={{
        background: "var(--admin-hero)",
        padding: "var(--admin-pad)",
        boxShadow:
          "0 24px 60px -18px var(--admin-hero-glow), var(--admin-shadow-1)",
      }}
    >
      <div className="relative z-10 flex items-start justify-between gap-3">
        <h2 className="text-xl font-light tracking-tight opacity-95">
          {label}
        </h2>
        {href && <ArrowLink href={href} label={`Open ${label}`} glass />}
      </div>

      {sparkline && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full opacity-55"
          viewBox="0 0 300 100"
          preserveAspectRatio="none"
        >
          <path
            d={smooth(sparkline, 300, 100)}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.55"
            strokeWidth="2"
          />
          <path
            d={`${smooth(sparkline, 300, 100)} L300 100 L0 100 Z`}
            fill="currentColor"
            fillOpacity="0.1"
          />
        </svg>
      )}

      <div className="@container relative z-10">
        <div className="tnum text-[length:min(46px,15cqi)] leading-none font-light whitespace-nowrap">
          <AdminCountUp to={value} prefix={prefix} suffix={suffix} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <DeltaPill value={delta} onHero />
          <span className="opacity-90">{note}</span>
        </div>
      </div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  prefix = "",
  suffix = "",
  delta,
  good = true,
  note = "Updated live",
  tint = "var(--admin-brand)",
  href,
}: {
  href?: string;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  delta: string;
  good?: boolean;
  note?: string;
  tint?: string;
}) {
  return (
    <AdminCard className="flex min-h-[230px] flex-col justify-between overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -bottom-10 size-52 rounded-full opacity-[0.14] blur-2xl"
        style={{ background: tint }}
      />
      <div className="relative flex items-start justify-between gap-3">
        <h2 className="text-xl font-light tracking-tight">{label}</h2>
        {href && <ArrowLink href={href} label={`Open ${label}`} />}
      </div>
      <div className="@container relative">
        <div className="tnum text-[length:min(46px,15cqi)] leading-none font-light whitespace-nowrap">
          <AdminCountUp to={value} prefix={prefix} suffix={suffix} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <DeltaPill value={delta} good={good} />
          <span className="text-admin-muted">{note}</span>
        </div>
      </div>
    </AdminCard>
  );
}
