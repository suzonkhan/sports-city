import {
  CalendarRange,
  Check,
  Clock,
  Crown,
  Droplets,
  Flame,
  ShieldCheck,
  Sparkles,
  Waves,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { BlurText } from "@/components/motion/blur-text";
import { CountUp } from "@/components/motion/count-up";
import { BookButton, InfoCallButton } from "@/components/shared/actions";
import { PageHero } from "@/components/shared/page-hero";
import { siteConfig } from "@/config/site";
import { sportPages, swimmingWalkIn } from "@/data/sports";
import { PricingCard } from "@/features/prices/pricing-card";

export const metadata: Metadata = {
  title: "Membership",
  description:
    "Pool, sauna, steam room and jacuzzi membership plans in BDT at ABG Sports City.",
};

const wellnessPillars = [
  {
    icon: Waves,
    title: "Indoor swimming pool",
    detail:
      "Lap and leisure lanes open every day from 8:00 AM to 11:00 PM in climate-protected comfort.",
  },
  {
    icon: Droplets,
    title: "Three recovery jacuzzis",
    detail:
      "Warm hydrotherapy jets built for post-match recovery after futsal, padel, football or cricket.",
  },
  {
    icon: Flame,
    title: "Sauna & steam room",
    detail:
      "Dedicated dry sauna and steam room included with every membership pass.",
  },
  {
    icon: ShieldCheck,
    title: "Showers & changing rooms",
    detail:
      "Clean changing suites with on-site showers and optional visit lockers.",
  },
];

export default function MembershipPage() {
  const swimming = sportPages.find((sport) => sport.slug === "swimming");
  const conditions = swimming?.conditions ?? [];

  return (
    <>
      <PageHero
        eyebrow="Pool & wellness"
        title="Membership"
        summary="One membership covers the indoor swimming pool, three jacuzzis, sauna and steam room. Call our venue desk to join."
        image="/media/pool.webp"
        imageAlt="The indoor swimming pool"
      >
        <InfoCallButton about="pool and wellness membership" />
        <a
          href="#plans"
          className="inline-flex h-11 items-center rounded-full border border-stage-foreground/35 px-6 text-sm font-semibold text-stage-foreground transition-colors hover:bg-stage-foreground/10"
        >
          Compare plans
        </a>
      </PageHero>

      <section
        aria-label="Wellness facilities at a glance"
        className="on-stage bg-stage text-stage-foreground"
      >
        <dl className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-12 sm:px-8 sm:py-14 lg:grid-cols-4">
          {[
            { label: "Indoor swimming pool", value: 1 },
            { label: "Recovery jacuzzis", value: 3 },
            { label: "Dry sauna", value: 1 },
            { label: "Steam room", value: 1 },
          ].map((item) => (
            <div
              key={item.label}
              className="flex flex-col-reverse gap-2 border-l-2 border-stage-foreground/35 pl-5"
            >
              <dt className="text-xs font-semibold tracking-widest text-stage-muted-foreground uppercase">
                {item.label}
              </dt>
              <dd className="font-heading text-5xl font-extrabold tabular-nums sm:text-6xl">
                <CountUp value={item.value} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-secondary py-16 sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
          <div className="text-center">
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Included in every pass
            </p>
            <BlurText
              text="Swim and recover under one roof"
              className="text-3xl font-extrabold uppercase sm:text-5xl"
            />
            <p className="mx-auto mt-4 max-w-prose text-muted-foreground">
              Whether you swim daily laps or drop in for recovery after a court
              session, every membership includes full access to the wellness
              suite.
            </p>
          </div>

          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {wellnessPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <li
                  key={pillar.title}
                  className="flex flex-col gap-3 rounded-2xl border bg-card p-6 text-card-foreground shadow-xs"
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-sport-swimming-bg text-sport-swimming">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-extrabold uppercase">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {pillar.detail}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        id="plans"
        aria-labelledby="membership-plans-heading"
        className="scroll-mt-24 bg-background py-16 sm:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
          <div className="text-center">
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Membership plans
            </p>
            <h2
              id="membership-plans-heading"
              className="text-3xl font-extrabold uppercase sm:text-5xl"
            >
              Choose your pass
            </h2>
            <p className="mx-auto mt-4 max-w-prose text-muted-foreground">
              All rates are in BDT. Memberships are activated directly with our
              reception desk by phone or at the venue.
            </p>
          </div>

          <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-3">
            <PricingCard
              icon={Clock}
              badge="Flexible"
              meta="1 month"
              title="Monthly"
              priceLabel="Rate"
              anchorFixed={6000}
              anchorUnit="/ month"
              summary="Month-to-month access to the indoor pool, three jacuzzis, sauna and steam room."
              rows={[{ label: "Monthly pass", unit: "1 month", price: 6000 }]}
              highlights={[
                "Full pool, 3 jacuzzis, sauna & steam",
                `Open ${siteConfig.hours}`,
                "Call our desk to activate",
              ]}
              ctaMode="call"
              sportSlug="swimming"
              callAbout="monthly pool and wellness membership"
            />

            <PricingCard
              featured
              icon={Crown}
              badge="Best value"
              meta="12 months"
              title="Yearly"
              priceLabel="Annual pass"
              anchorFixed={45000}
              anchorUnit="/ year"
              summary="Full-year membership working out to BDT 3,750 per month — save BDT 27,000 over monthly passes."
              rows={[
                { label: "Yearly pass", unit: "12 months", price: 45000 },
                {
                  label: "Effective monthly rate",
                  unit: "Per month",
                  price: 3750,
                },
              ]}
              highlights={[
                "Save BDT 27,000 compared to 12 monthly passes",
                "Full pool, 3 jacuzzis, sauna & steam",
                `Open ${siteConfig.hours}`,
              ]}
              ctaMode="call"
              sportSlug="swimming"
              callAbout="yearly pool and wellness membership"
            />

            <PricingCard
              icon={CalendarRange}
              badge="Save 17%"
              meta="6 months"
              title="Half-yearly"
              priceLabel="6-month pass"
              anchorFixed={30000}
              anchorUnit="/ 6 months"
              summary="Six-month pass working out to BDT 5,000 per month — save BDT 6,000 compared to monthly renewals."
              rows={[
                { label: "Half-yearly pass", unit: "6 months", price: 30000 },
                {
                  label: "Effective monthly rate",
                  unit: "Per month",
                  price: 5000,
                },
              ]}
              highlights={[
                "Save BDT 6,000 over six monthly passes",
                "Full pool, 3 jacuzzis, sauna & steam",
                "Ideal for regular weekly training",
              ]}
              ctaMode="call"
              sportSlug="swimming"
              callAbout="half-yearly pool and wellness membership"
            />
          </div>
        </div>
      </section>

      <section className="bg-secondary py-16 sm:py-24">
        <div className="mx-auto grid w-full max-w-7xl items-stretch gap-6 px-4 sm:px-8 lg:grid-cols-2">
          <PricingCard
            icon={Waves}
            badge="Book online"
            meta="1 hour session"
            title="Walk-in swimming"
            priceLabel="From"
            anchorPaths={["swimming", "swimmingKid"]}
            anchorUnit="/ 1 hour"
            summary="Not ready for a membership? Book a 1-hour pool slot online for kids, adults or a family pass."
            rows={swimmingWalkIn.rows}
            highlights={[
              "Book your 1-hour slot online up to 14 days ahead",
              "Family pass covers 2 parents and 2 kids",
              "On-site lockers available per visit",
            ]}
            ctaMode="book"
            sportSlug="swimming"
            callAbout="walk-in swimming"
          />

          <div className="flex flex-col justify-between gap-6 rounded-2xl border bg-card p-6 text-card-foreground shadow-xs sm:p-8">
            <div>
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sport-swimming-bg text-sport-swimming">
                  <Sparkles className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                    Pool guidelines
                  </span>
                  <h3 className="text-2xl font-bold uppercase">
                    Before you swim
                  </h3>
                </div>
              </div>

              <p className="mt-4 text-sm text-muted-foreground">
                Every swimmer and member follows our venue pool conditions so
                sessions stay clean and comfortable for everyone.
              </p>

              <ul className="mt-6 space-y-3 text-sm">
                {conditions.map((condition) => (
                  <li key={condition} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-sport-swimming-bg text-sport-swimming">
                      <Check size={12} strokeWidth={2.5} aria-hidden="true" />
                    </span>
                    <span className="text-muted-foreground">{condition}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t pt-6">
              <Link
                href="/academy#swimming"
                className="inline-flex h-11 items-center rounded-full border border-input bg-background px-6 text-sm font-semibold transition-colors hover:bg-secondary"
              >
                Swimming academy
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-11 items-center rounded-full border border-input bg-background px-6 text-sm font-semibold transition-colors hover:bg-secondary"
              >
                Visit Block-N desk
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="on-stage bg-stage-deep py-20 text-center text-stage-foreground sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
          <h2 className="text-3xl font-extrabold uppercase sm:text-5xl">
            Ready to join?
          </h2>
          <p className="mx-auto mt-4 max-w-prose text-stage-muted-foreground">
            Call our venue desk on {siteConfig.phoneDisplay} to activate a
            monthly, half-yearly or yearly wellness membership, or book a 1-hour
            pool slot online.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <InfoCallButton about="membership" />
            <BookButton sport="swimming" />
          </div>
        </div>
      </section>
    </>
  );
}
