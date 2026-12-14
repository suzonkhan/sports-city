import { Check, Phone, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { BookButton } from "@/components/shared/actions";
import { LivePrice } from "@/components/shared/live-price";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { sports } from "@/config/sports";
import type { RatePath } from "@/data/rates";
import type { PriceRow } from "@/data/sports";
import { formatBdt } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Iconic pricing table card: featured dark stage tier or crisp light card,
 * pairing a tier icon, tabular BDT price, structured rate rows, checkmarks,
 * and a clear online booking or enquiry CTA.
 */
export function PricingCard({
  featured = false,
  icon: Icon,
  badge,
  meta,
  title,
  priceLabel,
  anchorPaths,
  anchorFixed,
  anchorUnit,
  summary,
  rows,
  note,
  highlights,
  ctaMode,
  sportSlug,
  callAbout,
}: {
  featured?: boolean;
  icon: LucideIcon;
  badge: string;
  meta: string;
  title: string;
  priceLabel: string;
  anchorPaths?: RatePath[];
  anchorFixed?: number;
  anchorUnit: string;
  summary: string;
  rows: PriceRow[];
  note?: string;
  highlights: string[];
  ctaMode: "book" | "call" | "sport-link";
  sportSlug: string;
  callAbout: string;
}) {
  const muted = featured
    ? "text-stage-muted-foreground"
    : "text-muted-foreground";
  const badgeTone =
    sports.find((s) => s.id === sportSlug)?.badge ??
    "bg-secondary text-secondary-foreground";

  return (
    <article
      className={cn(
        "relative flex h-full flex-col overflow-hidden rounded-2xl border p-6 transition duration-300 ease-out hover:-translate-y-1 sm:p-8",
        featured
          ? "on-stage border-stage-foreground/20 bg-stage text-stage-foreground shadow-lg"
          : "bg-card text-card-foreground shadow-sm",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 top-0 h-1",
          featured ? "bg-electric-bright" : "bg-stage",
        )}
      />

      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-xl border",
            featured
              ? "border-stage-foreground/20 bg-stage-deep text-electric-bright"
              : cn("border-transparent", badgeTone),
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold",
              featured ? "bg-stage-foreground text-stage" : badgeTone,
            )}
          >
            {badge}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2">
        <h3 className="text-2xl font-bold text-balance uppercase">{title}</h3>
        <span
          className={cn(
            "shrink-0 text-xs font-semibold tracking-widest uppercase",
            muted,
          )}
        >
          {meta}
        </span>
      </div>

      <div className="mt-4">
        <span
          className={cn(
            "block text-xs font-semibold tracking-widest uppercase",
            muted,
          )}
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
          {anchorUnit && (
            <span className={cn("text-sm font-medium", muted)}>
              {anchorUnit}
            </span>
          )}
        </p>
      </div>

      <p className={cn("mt-3 text-sm text-pretty", muted)}>{summary}</p>

      <div
        className={cn(
          "mt-6 overflow-hidden rounded-xl border",
          featured
            ? "border-stage-foreground/15 bg-stage-deep"
            : "bg-secondary/60",
        )}
      >
        <table className="w-full text-left text-sm">
          <thead className="sr-only">
            <tr>
              <th scope="col">Option</th>
              <th scope="col">Duration or unit</th>
              <th scope="col">Price</th>
            </tr>
          </thead>
          <tbody
            className={cn(
              "divide-y",
              featured ? "divide-stage-foreground/15" : "divide-border",
            )}
          >
            {rows.map((row) => (
              <tr
                key={row.label}
                className={cn(
                  "transition-colors",
                  featured ? "hover:bg-stage-foreground/5" : "hover:bg-card",
                )}
              >
                <th scope="row" className="px-3.5 py-2.5 font-medium">
                  {row.label}
                </th>
                <td className={cn("px-2 py-2.5 text-xs sm:text-sm", muted)}>
                  {row.unit}
                </td>
                <td className="px-3.5 py-2.5 text-right font-semibold whitespace-nowrap tabular-nums">
                  {typeof row.price === "number" ? (
                    formatBdt(row.price)
                  ) : (
                    <LivePrice paths={[row.price]} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {note && <p className={cn("mt-3 text-xs text-pretty", muted)}>{note}</p>}

      {highlights.length > 0 && (
        <ul className="mt-6 space-y-2.5 text-sm">
          {highlights.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span
                className={cn(
                  "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                  featured
                    ? "bg-stage-foreground/15 text-electric-bright"
                    : badgeTone,
                )}
              >
                <Check size={12} strokeWidth={2.5} aria-hidden="true" />
              </span>
              <span className={cn("text-pretty", muted)}>{item}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto pt-6">
        {ctaMode === "book" ? (
          <BookButton sport={sportSlug} className="w-full" />
        ) : ctaMode === "sport-link" ? (
          <Button
            asChild
            size="lg"
            variant="outline"
            className="w-full rounded-full"
          >
            <Link href={`/sports/${sportSlug}`}>Explore facilities</Link>
          </Button>
        ) : (
          <a
            href={`tel:${siteConfig.phone}`}
            aria-label={`Call for information about ${callAbout}`}
            className={cn(
              "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition duration-300 ease-out active:scale-[0.98]",
              featured
                ? "bg-stage-foreground text-stage hover:bg-stage-foreground/85"
                : "border border-input bg-background text-foreground hover:bg-secondary",
            )}
          >
            <Phone size={15} aria-hidden="true" />
            Call for information
          </a>
        )}
      </div>
    </article>
  );
}
