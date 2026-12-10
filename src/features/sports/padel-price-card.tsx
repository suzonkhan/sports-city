import { Check, Phone } from "lucide-react";

import { Bar, Pop, RevealCard, Rise } from "@/components/motion/reveal";
import { BookButton } from "@/components/shared/actions";
import { LivePrice } from "@/components/shared/live-price";
import { siteConfig } from "@/config/site";
import { sports } from "@/config/sports";
import type { RatePath } from "@/data/rates";
import type { PriceRow } from "@/data/sports";
import { formatBdt } from "@/lib/format";

/**
 * A price card that builds itself as it scrolls into view: the top bar draws,
 * the price, rows and ticks follow in turn, and the featured card breathes.
 * Server component: the live prices stay on the server and only the motion
 * pieces are client code.
 */
export function PadelPriceCard({
  index,
  featured = false,
  badge,
  meta,
  title,
  priceLabel,
  anchorPaths,
  anchorFixed,
  anchorUnit,
  summary,
  rows,
  highlights,
  online,
  sportSlug,
  callAbout,
}: {
  index: number;
  featured?: boolean;
  badge: string;
  meta: string;
  title: string;
  priceLabel: string;
  anchorPaths?: RatePath[];
  anchorFixed?: number;
  anchorUnit: string;
  summary: string;
  rows: PriceRow[];
  highlights: string[];
  online: boolean;
  sportSlug: string;
  callAbout: string;
}) {
  const muted = featured
    ? "text-stage-muted-foreground"
    : "text-muted-foreground";
  const badgeTone =
    sports.find((s) => s.id === sportSlug)?.badge ??
    "bg-sport-padel-bg text-sport-padel";
  return (
    <RevealCard
      index={index}
      glow={featured}
      className={`relative flex h-full flex-col overflow-hidden rounded-2xl border p-6 sm:p-8 ${
        featured
          ? "on-stage border-stage-foreground/20 bg-stage text-stage-foreground"
          : "bg-card text-card-foreground"
      }`}
    >
      <Bar className="absolute inset-x-0 top-0 h-1 bg-stage" />

      <Rise className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={
            featured
              ? "rounded-full bg-stage-foreground px-3 py-1 text-xs font-semibold text-stage"
              : `rounded-full px-3 py-1 text-xs font-semibold ${badgeTone}`
          }
        >
          {badge}
        </span>
        <span
          className={`text-xs font-semibold tracking-widest uppercase ${
            featured ? "text-stage-muted-foreground" : "text-muted-foreground"
          }`}
        >
          {meta}
        </span>
      </Rise>

      <Rise as="h3" className="mt-4 text-2xl font-bold text-balance uppercase">
        {title}
      </Rise>

      <Rise className="mt-4">
        <span
          className={`block text-xs font-semibold tracking-widest uppercase ${muted}`}
        >
          {priceLabel}
        </span>
        <p className="mt-1 flex items-baseline gap-2 font-heading">
          <span className="text-4xl font-extrabold tabular-nums">
            {anchorPaths && anchorPaths.length > 0 ? (
              <LivePrice paths={anchorPaths} />
            ) : (
              formatBdt(anchorFixed ?? 0)
            )}
          </span>
          <span className={`text-sm font-medium ${muted}`}>{anchorUnit}</span>
        </p>
      </Rise>

      <Rise as="p" className={`mt-3 text-sm text-pretty ${muted}`}>
        {summary}
      </Rise>

      <dl
        className={`mt-6 rounded-lg border p-2 text-sm ${
          featured ? "border-stage-foreground/15 bg-stage-deep" : "bg-secondary"
        }`}
      >
        {rows.map((row) => (
          <Rise
            key={row.label}
            from="left"
            className={`flex items-baseline justify-between gap-3 rounded-md px-2 py-2 transition-colors duration-200 ${
              featured ? "hover:bg-stage-foreground/10" : "hover:bg-card"
            }`}
          >
            <dt className="font-medium">
              {row.label}{" "}
              <span className={`font-normal ${muted}`}>({row.unit})</span>
            </dt>
            <dd
              className={`font-semibold whitespace-nowrap tabular-nums ${
                featured ? "text-stage-foreground" : ""
              }`}
            >
              {typeof row.price === "number" ? (
                formatBdt(row.price)
              ) : (
                <LivePrice paths={[row.price]} />
              )}
            </dd>
          </Rise>
        ))}
      </dl>

      <ul className="mt-6 space-y-3 text-sm">
        {highlights.map((item) => (
          <Rise as="li" key={item} className="flex items-start gap-3">
            <Pop
              className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${
                featured
                  ? "bg-stage-foreground/15 text-stage-foreground"
                  : badgeTone
              }`}
            >
              <Check size={12} strokeWidth={2.5} aria-hidden="true" />
            </Pop>
            <span className={`text-pretty ${muted}`}>{item}</span>
          </Rise>
        ))}
      </ul>

      <Rise className="mt-auto pt-6">
        {online ? (
          <BookButton
            sport={sportSlug}
            className="w-full transition-transform duration-300 ease-out active:scale-[0.98]"
          />
        ) : (
          <a
            href={`tel:${siteConfig.phone}`}
            aria-label={`Call for information about ${callAbout}`}
            className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition duration-300 ease-out active:scale-[0.98] ${
              featured
                ? "bg-stage-foreground text-stage hover:bg-stage-foreground/85"
                : "border border-input bg-background text-foreground hover:bg-secondary"
            }`}
          >
            <Phone size={15} aria-hidden="true" />
            Call for information
          </a>
        )}
      </Rise>
    </RevealCard>
  );
}
