import { TicketPercent } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { BookButton, InfoCallButton } from "@/components/shared/actions";
import { LivePrice } from "@/components/shared/live-price";
import { PageHero } from "@/components/shared/page-hero";
import type { RatePath } from "@/data/rates";
import { sportPages } from "@/data/sports";
import type { BookableSportId } from "@/data/units";
import { PricesTabs, type PriceSportTab } from "@/features/prices/prices-tabs";
import { SportPricingView } from "@/features/prices/sport-pricing-view";

export const metadata: Metadata = {
  title: "Prices",
  description: "Court, field, class and membership prices in BDT.",
};

const tabRatePaths: Record<BookableSportId, RatePath[]> = {
  futsal: ["futsal"],
  football: ["footballDay", "footballFloodlit"],
  padel: ["padelIndoor", "padelOutdoor"],
  badminton: ["badminton"],
  basketball: [
    "basketballHalf.weekday.offPeak",
    "basketballHalf.weekday.peak",
    "basketballHalf.weekend.offPeak",
    "basketballHalf.weekend.peak",
  ],
  squash: ["squash"],
  swimming: ["swimming", "swimmingKid"],
  cricket: [
    "cricketIndoor",
    "cricketOutdoor",
    "cricketConcrete",
    "stadiumSession",
  ],
};

const pricedSports = sportPages.filter((sport) => sport.prices.length > 0);

async function PricesBoard({
  searchParams,
}: {
  searchParams: Promise<{ sport?: string | string[] }>;
}) {
  const query = await searchParams;
  const requested = Array.isArray(query.sport) ? query.sport[0] : query.sport;
  const initialSlug = (pricedSports.find((sport) => sport.slug === requested)
    ?.slug ?? pricedSports[0].slug) as BookableSportId;

  const tabs: PriceSportTab[] = pricedSports.map((sport) => {
    const slug = sport.slug as BookableSportId;
    return {
      slug,
      name: sport.name,
      startingPrice: <LivePrice paths={tabRatePaths[slug]} />,
      panel: <SportPricingView sport={sport} />,
    };
  });

  return <PricesTabs tabs={tabs} initialSlug={initialSlug} />;
}

export default function PricesPage({ searchParams }: PageProps<"/prices">) {
  const boxing = sportPages.find((sport) => sport.slug === "boxing");

  return (
    <>
      <PageHero
        compact
        overlap
        eyebrow="All in BDT"
        title="Prices"
        summary="Pick a sport below to compare court, field, stadium, class and membership rates. Courts and fields are booked online; classes and memberships are arranged with us directly."
      >
        <BookButton />
      </PageHero>

      <div className="mx-auto w-full max-w-7xl space-y-10 px-4 pb-16 sm:px-8">
        <div className="relative z-10 -mt-10">
          <Suspense
            fallback={
              <div className="rounded-2xl border bg-card p-8 text-sm text-muted-foreground">
                Loading sport prices…
              </div>
            }
          >
            <PricesBoard searchParams={searchParams} />
          </Suspense>
        </div>

        <section
          aria-label="Promotions and enquiry sports"
          className="grid gap-4 lg:grid-cols-2"
        >
          <div className="on-stage flex flex-col justify-between gap-4 rounded-2xl border border-stage-foreground/15 bg-stage p-6 text-stage-foreground sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-stage-deep text-electric-bright">
                <TicketPercent className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-extrabold uppercase">
                  Promo code ARENA10
                </h2>
                <p className="mt-1 text-sm text-stage-muted-foreground">
                  10% off online court and field hire. Bookings hold for 10
                  minutes during checkout and can be rescheduled once up to 24
                  hours before start time.
                </p>
              </div>
            </div>
            <BookButton className="shrink-0" />
          </div>

          {boxing && (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-extrabold uppercase">
                  {boxing.name} (Enquiry only)
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {boxing.summary}
                </p>
              </div>
              <InfoCallButton
                about="boxing"
                className="shrink-0 border border-input bg-background text-foreground hover:bg-secondary"
              />
            </div>
          )}
        </section>
      </div>
    </>
  );
}
