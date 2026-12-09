import Image from "next/image";
import Link from "next/link";

import { BlurText } from "@/components/motion/blur-text";
import { CountUp } from "@/components/motion/count-up";
import { TiltCard } from "@/components/motion/tilt-card";
import { BookButton, InfoCallButton } from "@/components/shared/actions";
import { LivePrice } from "@/components/shared/live-price";
import { PageHero } from "@/components/shared/page-hero";
import { PriceTable } from "@/components/shared/price-table";
import {
  padelEvents,
  padelFeatures,
  padelGallery,
  padelTestimonials,
  type Feature,
} from "@/data/padel-content";
import { blogPosts } from "@/data/blog";
import { sportPages, type SportPage } from "@/data/sports";
import { PostCard } from "@/features/blog/post-card";
import { formatDate } from "@/lib/format";
import { TestimonialCarousel } from "@/features/sports/testimonial-carousel";

const wrap = "mx-auto w-full max-w-7xl px-4 sm:px-8";
const heading = "text-4xl font-extrabold uppercase sm:text-5xl";

const tones = {
  light: "bg-background",
  tint: "bg-secondary",
  navy: "on-stage bg-stage text-stage-foreground",
  deep: "on-stage bg-stage-deep text-stage-foreground",
} as const;

type Tone = keyof typeof tones;

/** Every section: the homepage's spacing, eyebrow, heading and intro. */
function Section({
  tone,
  eyebrow,
  title,
  intro,
  children,
  id,
}: {
  tone: Tone;
  eyebrow: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
  id?: string;
}) {
  const dark = tone === "navy" || tone === "deep";
  return (
    <section
      id={id}
      className={`relative scroll-mt-28 py-20 sm:py-28 ${tones[tone]}`}
    >
      <div className={wrap}>
        <p
          className={`reveal-up mb-3 text-xs font-semibold tracking-[0.2em] uppercase ${dark ? "" : "text-muted-foreground"}`}
        >
          {eyebrow}
        </p>
        <BlurText text={title} className={heading} />
        {intro && (
          <p
            className={`mt-5 max-w-prose ${dark ? "text-stage-muted-foreground" : "text-muted-foreground"}`}
          >
            {intro}
          </p>
        )}
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

const steps = [
  {
    title: "Pick a slot",
    text: "Choose indoor or outdoor, a day up to 14 days ahead and a 90-minute start time.",
  },
  {
    title: "Pay online",
    text: "Confirm your court and pay on the website. Rackets can be added to the order.",
  },
  {
    title: "Play",
    text: "Your confirmation shows a reference. Quote it if you need to ask us about your court.",
  },
];

function FeatureColumn({
  items,
  align,
}: {
  items: Feature[];
  align: "left" | "right";
}) {
  return (
    <ul className="space-y-8">
      {items.map((item) => (
        <li
          key={item.title}
          className={`reveal-up ${align === "right" ? "lg:text-right" : ""}`}
        >
          <h3 className="text-xl font-extrabold uppercase">{item.title}</h3>
          <p className="mt-2 text-muted-foreground">{item.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** The padel page: courts first, then how to book, coaching and the academy. */
export function PadelLanding({ sport }: { sport: SportPage }) {
  const slots = (sport.slotTimes ?? "").split(/,\s*|\s+and\s+/);
  const indoor = sport.facilities.find((f) => f.title === "Indoor");
  const outdoor = sport.facilities.find((f) => f.title === "Outdoor");
  const [courtHire, coaching, academy] = sport.prices;

  const courts = [
    {
      name: "Indoor courts",
      detail: indoor?.detail,
      note: "Double courts indoors, out of the weather.",
      path: "padelIndoor" as const,
      className: "bg-stage text-stage-foreground on-stage",
    },
    {
      name: "Outdoor courts",
      detail: outdoor?.detail,
      note: "Open-air double courts.",
      path: "padelOutdoor" as const,
      className: "bg-card text-card-foreground",
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Book online"
        title="Padel at ABG Sports City"
        summary="Indoor and outdoor doubles courts, 90-minute slots, coaching and an academy. Choose your time and book it in a minute."
        image={sport.image}
        imageAlt={sport.imageAlt}
      >
        <BookButton sport={sport.slug} />
        <InfoCallButton about="padel" />
      </PageHero>

      <section
        aria-label="Padel at a glance"
        className="on-stage relative bg-stage text-stage-foreground"
      >
        <dl className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-4">
          {[
            { label: "Indoor courts", value: 12 },
            { label: "Outdoor courts", value: 16 },
            { label: "Slots a day", value: slots.length },
            { label: "Days ahead to book", value: 14 },
          ].map((item) => (
            <div
              key={item.label}
              className="flex flex-col-reverse gap-2 border-l-2 border-electric-bright pl-5"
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

      <Section
        tone="light"
        eyebrow="Choose your court"
        title="Two ways to play"
        intro="Both kinds are double courts, booked in 90-minute slots. Pick the one that suits your group."
      >
        <ul className="grid gap-4 md:grid-cols-2">
          {courts.map((court) => (
            <li key={court.name} className="reveal-up">
              <TiltCard
                maxTilt={6}
                hoverScale={1.02}
                wrapperClassName="h-full"
                className={`flex h-full flex-col gap-6 p-6 sm:p-8 ${court.className}`}
              >
                <div>
                  <h3 className="text-2xl font-extrabold uppercase">
                    {court.name}
                  </h3>
                  <p className="mt-2">{court.note}</p>
                </div>
                <p className="font-heading text-lg font-bold">{court.detail}</p>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-4">
                  <span>
                    <span className="block text-xs font-semibold tracking-widest uppercase">
                      Per 1.5 hours
                    </span>
                    <span className="font-heading text-4xl font-extrabold tabular-nums">
                      <LivePrice paths={[court.path]} />
                    </span>
                  </span>
                  <BookButton sport={sport.slug} className="px-6" />
                </div>
              </TiltCard>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-prose text-muted-foreground">
          Two outdoor singles courts are also open. Call us to ask about them.
          Rackets are for rent, per racket, per slot.
        </p>
      </Section>

      <Section
        tone="deep"
        eyebrow="How it works"
        title="From couch to court"
        intro="Three steps, all on this website."
      >
        <ol className="grid gap-4 md:grid-cols-3">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="reveal-up rounded-lg border border-stage-foreground/20 p-6 sm:p-8"
            >
              <span className="font-heading text-6xl font-extrabold text-electric-bright tabular-nums">
                {i + 1}
              </span>
              <h3 className="mt-4 text-xl font-extrabold uppercase">
                {step.title}
              </h3>
              <p className="mt-2 text-stage-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        tone="light"
        eyebrow="Daily start times"
        title="Ten slots a day"
        intro="Each slot is 1.5 hours and runs from the start time shown."
      >
        <ul className="flex flex-wrap gap-3">
          {slots.map((time, i) => (
            <li
              key={`${time}-${i}`}
              className="reveal-up rounded-full border bg-card px-6 py-3 font-heading text-lg font-bold tabular-nums"
            >
              {time}
            </li>
          ))}
        </ul>
      </Section>

      <Section
        tone="tint"
        eyebrow="Why play here"
        title="Built for players"
        intro="What you get on a padel visit to ABG Sports City."
      >
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,22rem)_1fr] lg:gap-14">
          <FeatureColumn items={padelFeatures.left} align="right" />
          <div className="reveal-wipe relative order-first aspect-4/5 overflow-hidden rounded-lg lg:order-none">
            <Image
              src="/media/padel.webp"
              alt="A padel player reaching for a high ball"
              fill
              sizes="(min-width: 1024px) 22rem, 100vw"
              className="object-cover object-center"
            />
          </div>
          <FeatureColumn items={padelFeatures.right} align="left" />
        </div>
      </Section>

      <Section
        tone="light"
        eyebrow="Gallery"
        title="On court at ABG"
        intro="Sample stills from the venue video. Real photos to come."
      >
        <div className="grid gap-4 lg:grid-cols-4">
          <div className="on-stage reveal-up flex flex-col justify-end gap-4 rounded-lg bg-stage p-6 text-stage-foreground sm:p-8">
            <h3 className="text-2xl font-extrabold uppercase">
              Your turn on court
            </h3>
            <p className="text-stage-muted-foreground">
              Pick a slot and play. Courts, coaching and match nights.
            </p>
            <BookButton sport={sport.slug} className="w-fit" />
          </div>
          <ul className="grid grid-cols-2 gap-4 lg:col-span-3 lg:grid-cols-3">
            {padelGallery.map((photo, i) => (
              <li
                key={`${photo.src}-${i}`}
                className="reveal-up group relative aspect-square overflow-hidden rounded-lg"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 1024px) 20vw, 50vw"
                  style={{ objectPosition: photo.position }}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section
        tone="tint"
        eyebrow="Prices"
        title="Courts, coaching, academy"
        intro="All prices in BDT."
      >
        <div className="grid items-start gap-4 lg:grid-cols-3">
          {[courtHire, coaching, academy].map((table) => (
            <div key={table.title} className="reveal-up">
              <PriceTable table={table} />
            </div>
          ))}
        </div>
      </Section>

      <Section
        tone="navy"
        eyebrow="Upcoming events"
        title="Join in on court"
        intro="Sample events for the prototype. Call us for what is on."
      >
        <ul className="grid gap-4 md:grid-cols-3">
          {padelEvents.map((event) => (
            <li key={event.title} className="reveal-up">
              <TiltCard
                maxTilt={5}
                hoverScale={1.02}
                wrapperClassName="h-full"
                className="flex h-full gap-5 border-stage-foreground/20 bg-stage-deep p-6 text-stage-foreground"
              >
                <time
                  dateTime={event.date}
                  className="flex size-20 shrink-0 flex-col items-center justify-center rounded-lg bg-stage-foreground text-stage"
                >
                  <span className="font-heading text-3xl leading-none font-extrabold tabular-nums">
                    {formatDate(event.date, { day: "numeric" })}
                  </span>
                  <span className="mt-1 text-xs font-bold tracking-widest uppercase">
                    {formatDate(event.date, { month: "short" })}
                  </span>
                </time>
                <div className="flex flex-col">
                  <h3 className="text-lg font-extrabold uppercase">
                    {event.title}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-electric-bright">
                    {formatDate(event.date, { weekday: "long" })}, {event.time}
                  </p>
                  <p className="mt-2 text-sm text-stage-muted-foreground">
                    {event.detail}
                  </p>
                </div>
              </TiltCard>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        tone="light"
        eyebrow="Players say"
        title="Loved on court"
        intro="Sample reviews for the prototype. Names are invented."
      >
        <TestimonialCarousel items={padelTestimonials} />
      </Section>

      <Section
        tone="tint"
        eyebrow="From the blog"
        title="Tips and news"
        intro="Sample posts for the prototype."
      >
        <ul className="grid gap-4 md:grid-cols-3">
          {blogPosts.slice(0, 3).map((post) => (
            <li key={post.slug} className="reveal-up">
              <PostCard post={post} />
            </li>
          ))}
        </ul>
        <Link
          href="/blog"
          className="mt-8 inline-flex h-11 items-center rounded-full border border-foreground/30 px-6 text-sm font-semibold hover:bg-foreground/10"
        >
          All posts
        </Link>
      </Section>

      <nav
        aria-label="Other sports"
        className="on-stage bg-stage-deep py-14 text-stage-foreground"
      >
        <div className={wrap}>
          <h2 className="mb-6 font-sans text-xs font-semibold tracking-[0.2em] uppercase">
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
