import {
  Building2,
  Clock,
  GraduationCap,
  Layers,
  MapPin,
  PackagePlus,
  Sparkles,
  Tag,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { BookButton } from "@/components/shared/actions";
import { sports } from "@/config/sports";
import { addOns } from "@/data/add-ons";
import type { RatePath } from "@/data/rates";
import { sportLandingContent } from "@/data/sport-content";
import type { PriceTable, SportPage } from "@/data/sports";
import type { BookableSportId } from "@/data/units";
import { sportIcons } from "@/features/booking/sport-icons";
import { PricingCard } from "@/features/prices/pricing-card";
import { formatBdt } from "@/lib/format";
import { cn } from "@/lib/utils";

type CardSpec = {
  icon: LucideIcon;
  badge: string;
  meta: string;
  title: string;
  priceLabel: string;
  anchorPaths?: RatePath[];
  anchorFixed?: number;
  anchorUnit: string;
  summary: string;
  highlights: string[];
  ctaMode: "book" | "call" | "sport-link";
};

function padelCardSpecs(sport: SportPage): CardSpec[] {
  const [courtHire, coaching, academy] = sport.prices;
  return [
    {
      icon: sportIcons.padel,
      badge: "Book online",
      meta: "90 minute slots",
      title: courtHire.title,
      priceLabel: "From",
      anchorPaths: ["padelIndoor", "padelOutdoor"],
      anchorUnit: "/ 90 min slot",
      summary:
        "Reserve an indoor or outdoor doubles court up to 14 days ahead and add rackets at checkout.",
      highlights: [
        "Instant online confirmation",
        "Add up to 4 rackets at checkout",
        "Optional ball cans available",
      ],
      ctaMode: "book",
    },
    {
      icon: Users,
      badge: "Enquiry only",
      meta: "1 hour session",
      title: "Padel coaching",
      priceLabel: "From",
      anchorFixed:
        typeof coaching.rows[0]?.price === "number"
          ? coaching.rows[0].price
          : 7000,
      anchorUnit: "/ 1 hour",
      summary:
        "Private and small group coaching tailored to your pace. Share your group size when you call.",
      highlights: [
        "Private 1 to 1 or up to 4 players",
        "Flexible weekday and weekend times",
      ],
      ctaMode: "call",
    },
    {
      icon: GraduationCap,
      badge: "Enquiry only",
      meta: "2 classes a week",
      title: "Padel academy",
      priceLabel: "Monthly",
      anchorFixed:
        typeof academy.rows[1]?.price === "number"
          ? academy.rows[1].price
          : 5000,
      anchorUnit: "/ month",
      summary:
        "Structured weekly training across two classes a week, plus a one time admission fee.",
      highlights: [
        "Two structured sessions every week",
        "Build fundamentals and match play",
      ],
      ctaMode: "call",
    },
  ];
}

function tableCardIcon(slug: BookableSportId, index: number): LucideIcon {
  if (index === 0) return sportIcons[slug];
  if (slug === "basketball") return Layers;
  if (slug === "cricket") return Building2;
  if (slug === "swimming") return index === 1 ? Sparkles : GraduationCap;
  return Users;
}

function cardSpecFromTable(
  sport: SportPage,
  table: PriceTable,
  index: number,
): CardSpec {
  const slug = sport.slug as BookableSportId;
  const content = sportLandingContent[sport.slug]?.prices;
  const cardMeta = content?.cards[index];

  const primaryRows = table.rows.filter(
    (row) => !["Locker", "Racket rental"].includes(row.label),
  );
  const anchorSource = primaryRows.length > 0 ? primaryRows : table.rows;
  const ratePaths = anchorSource
    .map((row) => row.price)
    .filter((price): price is RatePath => typeof price === "string");
  const numericPrices = anchorSource
    .map((row) => row.price)
    .filter((price): price is number => typeof price === "number");
  const minNumeric = numericPrices.length > 0 ? Math.min(...numericPrices) : 0;

  // Swimming walk-in lists Kids (500, numeric) and Adult ("swimming", live).
  const anchorPaths: RatePath[] | undefined =
    slug === "swimming" && index === 0
      ? ["swimming", "swimmingKid"]
      : ratePaths.length > 0
        ? ratePaths
        : undefined;

  const online = sport.online && (slug !== "swimming" || index === 0);

  return {
    icon: tableCardIcon(slug, index),
    badge: online ? "Book online" : "Enquiry only",
    meta: cardMeta?.meta ?? table.rows[0]?.unit ?? "Venue rate",
    title: cardMeta?.title ?? table.title,
    priceLabel: cardMeta?.priceLabel ?? "From",
    anchorPaths,
    anchorFixed: anchorPaths ? undefined : minNumeric,
    anchorUnit: cardMeta?.anchorUnit ?? "",
    summary:
      cardMeta?.summary ??
      table.note ??
      (online
        ? `Reserve ${sport.name.toLowerCase()} online up to 14 days ahead.`
        : "Arranged directly with our venue desk by phone."),
    highlights: cardMeta?.highlights ?? [],
    ctaMode: online ? "book" : "call",
  };
}

/** Server-rendered iconic pricing panel for one sport inside `/prices`. */
export function SportPricingView({ sport }: { sport: SportPage }) {
  const slug = sport.slug as BookableSportId;
  const SportIcon = sportIcons[slug];
  const badgeTone =
    sports.find((item) => item.id === slug)?.badge ??
    "bg-secondary text-secondary-foreground";
  const sportAddOns = addOns[slug] ?? [];
  const contentPrices = sportLandingContent[sport.slug]?.prices;

  const primarySpecs =
    slug === "padel"
      ? padelCardSpecs(sport)
      : sport.prices.map((table, index) =>
          cardSpecFromTable(sport, table, index),
        );

  const singleTableSport = sport.prices.length === 1 && sportAddOns.length > 0;
  const extraAddOns =
    slug === "padel" || slug === "basketball" ? sportAddOns : [];
  const policyNote =
    slug === "padel"
      ? "All prices are in BDT. Court bookings can be rescheduled online once up to 24 hours before start time. Outdoor singles courts, coaching and academy spots are arranged by phone."
      : contentPrices?.policyNote;

  const totalCards = primarySpecs.length + (singleTableSport ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-card p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span
              className={cn(
                "grid size-12 shrink-0 place-items-center rounded-xl",
                badgeTone,
              )}
            >
              <SportIcon className="size-6" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-extrabold uppercase sm:text-3xl">
                  {sport.name}
                </h2>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    badgeTone,
                  )}
                >
                  {sport.online ? "Online booking" : "Enquiry only"}
                </span>
              </div>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:text-base">
                {sport.summary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/sports/${sport.slug}`}
              className="inline-flex h-11 items-center rounded-full border border-input bg-background px-5 text-sm font-semibold transition-colors hover:bg-secondary"
            >
              Explore {sport.name}
            </Link>
            {sport.online && <BookButton sport={sport.slug} />}
          </div>
        </div>

        {(sport.facilities.length > 0 || sport.slotTimes) && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
            {sport.facilities.map((facility) => (
              <span
                key={facility.title}
                className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground"
              >
                <MapPin
                  className="size-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="font-semibold">{facility.title}:</span>
                <span className="text-muted-foreground">{facility.detail}</span>
              </span>
            ))}
            {sport.slotTimes && (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
                <Clock
                  className="size-3.5 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="text-muted-foreground">{sport.slotTimes}</span>
              </span>
            )}
          </div>
        )}
      </div>

      <div
        className={cn(
          "grid items-stretch gap-6",
          totalCards === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3",
        )}
      >
        {sport.prices.map((table, index) => {
          const spec = primarySpecs[index];
          return (
            <PricingCard
              key={table.title}
              featured={index === 0}
              icon={spec.icon}
              badge={spec.badge}
              meta={spec.meta}
              title={spec.title}
              priceLabel={spec.priceLabel}
              anchorPaths={spec.anchorPaths}
              anchorFixed={spec.anchorFixed}
              anchorUnit={spec.anchorUnit}
              summary={spec.summary}
              rows={table.rows}
              note={table.note}
              highlights={spec.highlights}
              ctaMode={spec.ctaMode}
              sportSlug={sport.slug}
              callAbout={`${sport.name.toLowerCase()} ${table.title.toLowerCase()}`}
            />
          );
        })}

        {singleTableSport && (
          <PricingCard
            featured={false}
            icon={PackagePlus}
            badge="Optional add-ons"
            meta="Per booking"
            title="Match gear & extras"
            priceLabel="From"
            anchorFixed={Math.min(...sportAddOns.map((item) => item.price))}
            anchorUnit="/ add-on"
            summary="Add optional match gear when you book online. Each item can be selected once per booking."
            rows={sportAddOns.map((item) => ({
              label: item.name,
              unit: "Per booking",
              price: item.price,
            }))}
            highlights={[
              "Promo code ARENA10 takes 10% off court hire",
              "10-minute checkout hold while paying",
              "Reschedule once online up to 24 hours ahead",
            ]}
            ctaMode="sport-link"
            sportSlug={sport.slug}
            callAbout={sport.name.toLowerCase()}
          />
        )}
      </div>

      {extraAddOns.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-5 py-4 text-sm">
          <div className="flex items-center gap-2 font-semibold">
            <Tag className="size-4 text-muted-foreground" aria-hidden="true" />
            <span>Optional checkout gear</span>
          </div>
          <ul className="flex flex-wrap gap-2">
            {extraAddOns.map((item) => (
              <li
                key={item.id}
                className="inline-flex items-center gap-2 rounded-lg bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground"
              >
                <span>{item.name}</span>
                <span className="font-bold tabular-nums">
                  {formatBdt(item.price)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {sport.conditions && sport.conditions.length > 0 && (
        <div className="rounded-xl border bg-card px-5 py-4">
          <h3 className="text-xs font-bold tracking-widest uppercase">
            Before you swim
          </h3>
          <ul className="mt-2.5 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-muted-foreground">
            {sport.conditions.map((condition) => (
              <li key={condition}>{condition}</li>
            ))}
          </ul>
        </div>
      )}

      {policyNote && (
        <p className="rounded-xl border bg-card px-5 py-3.5 text-center text-sm text-pretty text-muted-foreground">
          {policyNote}
        </p>
      )}
    </div>
  );
}
