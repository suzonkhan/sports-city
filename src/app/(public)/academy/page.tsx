import type { Metadata } from "next";

import { InfoCallButton } from "@/components/shared/actions";
import { PageHero } from "@/components/shared/page-hero";
import { PriceTable } from "@/components/shared/price-table";
import {
  academyTimetable,
  padelAcademy,
  padelCoaching,
  swimmingAcademy,
} from "@/data/sports";

export const metadata: Metadata = {
  title: "Academy and coaching",
  description: "Padel coaching, the padel academy and the swimming academy.",
};

const section = "mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-16 sm:px-8";
const heading = "mb-8 text-3xl font-extrabold uppercase sm:text-4xl";

export default function AcademyPage() {
  return (
    <>
      <PageHero
        eyebrow="Learn at the venue"
        title="Academy and coaching"
        summary="Padel and swimming lessons for kids and adults. Call us to join; classes are not booked online."
        image="/media/swimmer.webp"
        imageAlt="A swimmer training in the pool"
      >
        <InfoCallButton />
      </PageHero>

      <section id="padel" className={section}>
        <h2 className={heading}>Padel</h2>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <PriceTable table={padelCoaching} />
          <PriceTable table={padelAcademy} />
        </div>
      </section>

      <section id="swimming" className={section}>
        <h2 className={heading}>Swimming</h2>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <PriceTable table={swimmingAcademy} />
          <div className="rounded-lg border bg-card p-5">
            <h3 className="mb-4 font-bold">Weekly timetable</h3>
            <dl className="space-y-4 text-sm">
              {academyTimetable.map((row) => (
                <div key={row.day}>
                  <dt className="font-semibold">{row.day}</dt>
                  <dd className="text-muted-foreground">{row.sessions}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="football" className={section}>
        <h2 className={heading}>Football</h2>
        <div className="rounded-lg border bg-card p-6">
          <p className="max-w-prose text-muted-foreground">
            Football academy details, session times and fees are shared directly
            by the venue. Call us for information.
          </p>
        </div>
      </section>

      <section id="cricket" className={section}>
        <h2 className={heading}>Cricket</h2>
        <div className="rounded-lg border bg-card p-6">
          <p className="max-w-prose text-muted-foreground">
            Cricket academy details, session times and fees are shared directly
            by the venue. Call us for information.
          </p>
        </div>
      </section>
    </>
  );
}
