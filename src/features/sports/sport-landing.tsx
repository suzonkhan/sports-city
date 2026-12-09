import Link from "next/link";

import { BookButton, InfoCallButton } from "@/components/shared/actions";
import { PageHero } from "@/components/shared/page-hero";
import { PriceTable } from "@/components/shared/price-table";
import { sportPages, type SportPage } from "@/data/sports";

const heading = "mb-8 text-3xl font-extrabold uppercase sm:text-4xl";
const wrap = "mx-auto w-full max-w-7xl px-4 sm:px-8";

/** One layout for every sport; sections without information are left out. */
export function SportLanding({ sport }: { sport: SportPage }) {
  return (
    <>
      <PageHero
        eyebrow={sport.online ? "Book online" : "Call for information"}
        title={sport.name}
        summary={sport.summary}
        image={sport.image}
        imageAlt={sport.imageAlt}
      >
        {sport.online && <BookButton sport={sport.slug} />}
        <InfoCallButton />
      </PageHero>

      {sport.facilities.length > 0 && (
        <section className={`${wrap} py-16 sm:py-24`}>
          <h2 className={heading}>Facilities</h2>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {sport.facilities.map((item) => (
              <div
                key={item.title}
                className="reveal-up rounded-lg border bg-card p-5"
              >
                <dt className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                  {item.title}
                </dt>
                <dd className="mt-2 font-heading text-xl font-bold sm:text-2xl">
                  {item.detail}
                </dd>
              </div>
            ))}
          </dl>
          {sport.slotTimes && (
            <p className="mt-6 max-w-prose text-muted-foreground">
              <strong className="text-foreground">Slot start times:</strong>{" "}
              {sport.slotTimes}. Open for booking up to 14 days ahead.
            </p>
          )}
        </section>
      )}

      {sport.prices.length > 0 && (
        <section className={`${wrap} pb-16 sm:pb-24`}>
          <h2 className={heading}>Prices</h2>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            {sport.prices.map((table) => (
              <PriceTable key={table.title} table={table} />
            ))}
          </div>
        </section>
      )}

      {sport.conditions && (
        <section className={`${wrap} pb-16 sm:pb-24`}>
          <h2 className={heading}>Before you swim</h2>
          <ul className="max-w-prose list-disc space-y-2 pl-5">
            {sport.conditions.map((condition) => (
              <li key={condition}>{condition}</li>
            ))}
          </ul>
        </section>
      )}

      <nav
        aria-label="Other sports"
        className="on-stage bg-stage py-14 text-stage-foreground"
      >
        <div className={wrap}>
          <h2 className="mb-6 text-xs font-semibold tracking-[0.2em] uppercase">
            Other sports
          </h2>
          <ul className="flex flex-wrap gap-3">
            {sportPages
              .filter((other) => other.slug !== sport.slug)
              .map((other) => (
                <li key={other.slug}>
                  <Link
                    href={`/sports/${other.slug}`}
                    className="inline-flex h-11 items-center rounded-full border border-stage-foreground/30 px-6 text-sm font-semibold hover:bg-stage-foreground/10"
                  >
                    {other.name}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </nav>
    </>
  );
}
