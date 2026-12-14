import {
  ArrowDownRight,
  CalendarDays,
  Clock,
  GraduationCap,
  Phone,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { InfoCallButton } from "@/components/shared/actions";
import { PageHero } from "@/components/shared/page-hero";
import { siteConfig } from "@/config/site";
import { sports } from "@/config/sports";
import {
  academyTimetable,
  padelAcademy,
  padelCoaching,
  swimmingAcademy,
} from "@/data/sports";
import { sportIcons } from "@/features/booking/sport-icons";
import { PricingCard } from "@/features/prices/pricing-card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Academy and coaching",
  description:
    "Padel coaching, the padel academy, the swimming academy, plus football and cricket academy enquiries at ABG Sports City.",
};

const academyNav = [
  {
    id: "padel",
    slug: "padel" as const,
    name: "Padel",
    meta: "From BDT 5,000 / mo",
  },
  {
    id: "swimming",
    slug: "swimming" as const,
    name: "Swimming",
    meta: "8 sessions / month",
  },
  {
    id: "football",
    slug: "football" as const,
    name: "Football",
    meta: "Enquire by phone",
  },
  {
    id: "cricket",
    slug: "cricket" as const,
    name: "Cricket",
    meta: "Enquire by phone",
  },
];

const enquiryAcademies = [
  {
    id: "football",
    slug: "football" as const,
    title: "Football academy",
    image: "/media/football-academy.jpg",
    imageAlt: "A football boot resting on a match ball on grass",
    badge: "South Zone pitches",
    summary:
      "Football academy details, session times and fees are shared directly by the venue. Call us for information.",
    facilities: "2 floodlit 11-a-side fields in the South Zone",
  },
  {
    id: "cricket",
    slug: "cricket" as const,
    title: "Cricket academy",
    image: "/media/cricket-academy.jpg",
    imageAlt: "A cricket batsman striking the ball on the pitch",
    badge: "Nets & stadium",
    summary:
      "Cricket academy details, session times and fees are shared directly by the venue. Call us for information.",
    facilities:
      "7 indoor nets, 10 outdoor nets, 3 concrete nets & Anvir Cricket Stadium",
  },
];

export default function AcademyPage() {
  const PadelIcon = sportIcons.padel;
  const SwimmingIcon = sportIcons.swimming;

  return (
    <>
      <PageHero
        overlap
        eyebrow="Learn at the venue"
        title="Academy and coaching"
        summary="Padel coaching, the padel academy and the swimming academy, plus football and cricket programmes. Call our desk to join; classes are not booked online."
        image="/media/swimmer.webp"
        imageAlt="A swimmer training in the pool"
      >
        <InfoCallButton about="academy and coaching" />
      </PageHero>

      <nav
        aria-label="Academy programmes"
        className="relative z-10 mx-auto -mt-10 w-full max-w-7xl px-4 sm:px-8"
      >
        <ul className="grid grid-cols-2 gap-3 rounded-2xl border bg-card p-3 shadow-sm lg:grid-cols-4">
          {academyNav.map((item) => {
            const Icon = sportIcons[item.slug];
            const badgeTone =
              sports.find((sport) => sport.id === item.slug)?.badge ??
              "bg-secondary text-secondary-foreground";

            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-transparent bg-secondary/50 p-3 transition-colors hover:border-border hover:bg-secondary"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-lg",
                        badgeTone,
                      )}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block truncate font-heading text-sm font-extrabold uppercase">
                        {item.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {item.meta}
                      </span>
                    </div>
                  </div>
                  <ArrowDownRight
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <section
        id="padel"
        aria-labelledby="padel-academy-heading"
        className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-16 sm:px-8 sm:py-24"
      >
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-sport-padel-bg text-sport-padel">
              <PadelIcon className="size-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                Racket coaching
              </p>
              <h2
                id="padel-academy-heading"
                className="mt-1 text-3xl font-extrabold uppercase sm:text-4xl"
              >
                Padel coaching &amp; academy
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:text-base">
                One-hour private or group coaching sessions, plus a weekly
                academy with two classes a week.
              </p>
            </div>
          </div>
          <Link
            href="/sports/padel"
            className="inline-flex h-11 w-fit items-center rounded-full border border-input bg-background px-6 text-sm font-semibold transition-colors hover:bg-secondary"
          >
            Explore Padel
          </Link>
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-2">
          <PricingCard
            featured
            icon={Users}
            badge="Enquiry only"
            meta="1 hour session"
            title="Padel coaching"
            priceLabel="From"
            anchorFixed={7000}
            anchorUnit="/ 1 hour"
            summary="Private 1-to-1 and small group coaching up to 4 players, tailored to your level."
            rows={padelCoaching.rows}
            highlights={[
              "1 to 4 players per 1-hour session",
              "12 indoor & 16 outdoor double courts",
              "Rackets available to rent on site",
            ]}
            ctaMode="call"
            sportSlug="padel"
            callAbout="padel coaching"
          />

          <PricingCard
            icon={GraduationCap}
            badge="Enquiry only"
            meta="2 classes a week"
            title="Padel academy"
            priceLabel="Monthly"
            anchorFixed={5000}
            anchorUnit="/ month"
            summary="Structured weekly training across two classes a week, plus a one-time admission fee."
            rows={padelAcademy.rows}
            highlights={[
              "Two structured classes every week",
              "Build fundamentals, wall play and match tactics",
              "Call our venue desk to join a batch",
            ]}
            ctaMode="call"
            sportSlug="padel"
            callAbout="padel academy"
          />
        </div>
      </section>

      <section
        id="swimming"
        aria-labelledby="swimming-academy-heading"
        className="scroll-mt-24 bg-secondary py-16 sm:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-sport-swimming-bg text-sport-swimming">
                <SwimmingIcon className="size-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                  Kids &amp; adults
                </p>
                <h2
                  id="swimming-academy-heading"
                  className="mt-1 text-3xl font-extrabold uppercase sm:text-4xl"
                >
                  Swimming academy
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:text-base">
                  Eight 1-hour sessions a month (two classes a week) in group,
                  2-to-4 small group, or 1-to-1 formats.
                </p>
              </div>
            </div>
            <Link
              href="/sports/swimming"
              className="inline-flex h-11 w-fit items-center rounded-full border border-input bg-background px-6 text-sm font-semibold transition-colors hover:bg-card"
            >
              Explore Swimming
            </Link>
          </div>

          <div className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_1fr]">
            <PricingCard
              featured
              icon={GraduationCap}
              badge="Enquiry only"
              meta="8 sessions / month"
              title="Swimming academy fees"
              priceLabel="From"
              anchorFixed={5000}
              anchorUnit="/ month"
              summary="Monthly fees for kids (up to 12 years old) and adults across group, small-group and private lessons."
              rows={swimmingAcademy.rows}
              note={swimmingAcademy.note}
              highlights={[
                "8 one-hour sessions per month (2 a week)",
                "Arrive 10 minutes before academy sessions",
                "Silicone cap, goggles & synthetic swimwear required",
              ]}
              ctaMode="call"
              sportSlug="swimming"
              callAbout="swimming academy"
            />

            <div className="flex flex-col justify-between rounded-2xl border bg-card p-6 text-card-foreground shadow-xs sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sport-swimming-bg text-sport-swimming">
                      <CalendarDays className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                        Schedule
                      </span>
                      <h3 className="text-2xl font-bold uppercase">
                        Weekly timetable
                      </h3>
                    </div>
                  </div>
                </div>

                <dl className="mt-6 divide-y rounded-xl border bg-secondary/50 text-sm">
                  {academyTimetable.map((row) => (
                    <div key={row.day} className="px-4 py-3.5">
                      <dt className="flex items-center gap-2 font-bold">
                        <Clock
                          className="size-3.5 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                        {row.day}
                      </dt>
                      <dd className="mt-1 pl-5 text-muted-foreground">
                        {row.sessions}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-6 space-y-3 border-t pt-5 text-xs text-muted-foreground">
                <p>
                  Note: The 6:00–7:00 PM Friday and Saturday slot is currently
                  not running. Fees are non-refundable and non-transferable.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/membership"
                    className="inline-flex h-10 items-center rounded-full border border-input bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
                  >
                    Pool &amp; wellness membership
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="Football and cricket academies"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-8 sm:py-24"
      >
        <div className="mb-10">
          <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Field &amp; ground programmes
          </p>
          <h2 className="text-3xl font-extrabold uppercase sm:text-4xl">
            Football &amp; cricket academies
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {enquiryAcademies.map((academy) => {
            const Icon = sportIcons[academy.slug];
            const badgeTone =
              sports.find((sport) => sport.id === academy.slug)?.badge ??
              "bg-secondary text-secondary-foreground";

            return (
              <article
                key={academy.id}
                id={academy.id}
                className="flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-xs"
              >
                <div className="relative aspect-video overflow-hidden">
                  <Image
                    src={academy.image}
                    alt={academy.imageAlt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-linear-to-t from-stage-deep via-stage-deep/40 to-transparent"
                  />
                  <span className="on-stage absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-stage px-3 py-1 text-xs font-semibold text-stage-foreground">
                    <Icon className="size-3.5" aria-hidden="true" />
                    {academy.badge}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-lg",
                        badgeTone,
                      )}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-2xl font-extrabold uppercase">
                      {academy.title}
                    </h3>
                  </div>

                  <p className="mt-4 text-sm text-muted-foreground sm:text-base">
                    {academy.summary}
                  </p>
                  <p className="mt-3 text-xs font-medium text-muted-foreground">
                    Facilities: {academy.facilities}
                  </p>

                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                    <a
                      href={`tel:${siteConfig.phone}`}
                      aria-label={`Call for information about ${academy.title.toLowerCase()}`}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                    >
                      <Phone className="size-4" aria-hidden="true" />
                      Call for information
                    </a>
                    <Link
                      href={`/sports/${academy.slug}`}
                      className="inline-flex h-11 items-center rounded-full border border-input bg-background px-6 text-sm font-semibold transition-colors hover:bg-secondary"
                    >
                      Explore {academy.slug}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="on-stage bg-stage-deep py-20 text-center text-stage-foreground sm:py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
          <h2 className="text-3xl font-extrabold uppercase sm:text-5xl">
            Join an academy
          </h2>
          <p className="mx-auto mt-4 max-w-prose text-stage-muted-foreground">
            Call our reception desk on {siteConfig.phoneDisplay} (
            {siteConfig.hours}) for coaching schedules, assessments and
            available spots.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <InfoCallButton about="academy programmes" />
            <Link
              href="/prices"
              className="inline-flex h-11 items-center rounded-full border border-stage-foreground/35 px-6 text-sm font-semibold text-stage-foreground transition-colors hover:bg-stage-foreground/10"
            >
              View all prices
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
