import type { Metadata } from "next";
import Link from "next/link";

import { BookButton } from "@/components/shared/actions";
import { PageHero } from "@/components/shared/page-hero";
import { PriceTable } from "@/components/shared/price-table";
import { sportPages } from "@/data/sports";

export const metadata: Metadata = {
  title: "Prices",
  description: "Court, field, class and membership prices in BDT.",
};

export default function PricesPage() {
  return (
    <>
      <PageHero
        eyebrow="All in BDT"
        title="Prices"
        summary="Courts and fields are booked and paid for online. Classes and memberships are arranged with us directly."
      >
        <BookButton />
      </PageHero>
      <div className="mx-auto w-full max-w-7xl space-y-14 px-4 py-16 sm:px-8">
        {sportPages
          .filter((sport) => sport.prices.length > 0)
          .map((sport) => (
            <section key={sport.slug}>
              <h2 className="mb-6 text-3xl font-extrabold uppercase">
                <Link
                  href={`/sports/${sport.slug}`}
                  className="rounded-sm underline-offset-8 hover:underline"
                >
                  {sport.name}
                </Link>
              </h2>
              <div className="grid items-start gap-4 lg:grid-cols-2">
                {sport.prices.map((table) => (
                  <PriceTable key={table.title} table={table} />
                ))}
              </div>
            </section>
          ))}
      </div>
    </>
  );
}
