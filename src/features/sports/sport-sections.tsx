import { Check, ChevronDown, Phone, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { BlurText } from "@/components/motion/blur-text";
import { TiltCard } from "@/components/motion/tilt-card";
import { BookButton, InfoCallButton } from "@/components/shared/actions";
import { LivePrice } from "@/components/shared/live-price";
import { siteConfig } from "@/config/site";
import { blogPosts } from "@/data/blog";
import type {
  Coach,
  Faq,
  Feature,
  GalleryPhoto,
  PadelEvent,
  Testimonial,
} from "@/data/padel-content";
import type { RatePath } from "@/data/rates";
import { sportPages, type PriceRow } from "@/data/sports";
import { PostCard } from "@/features/blog/post-card";
import { TestimonialCarousel } from "@/features/sports/testimonial-carousel";
import { formatBdt, formatDate } from "@/lib/format";

export const wrap = "mx-auto w-full max-w-7xl px-4 sm:px-8";
const heading = "text-4xl font-extrabold uppercase sm:text-5xl";

const tones = {
  light: "bg-background",
  tint: "bg-secondary",
  navy: "on-stage bg-stage text-stage-foreground",
  deep: "on-stage bg-stage-deep text-stage-foreground",
} as const;

export type Tone = keyof typeof tones;

export type StepItem = {
  title: string;
  text: string;
  icon: LucideIcon;
};

/** Shared section shell: spacing, centered eyebrow, heading and intro. */
export function Section({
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
        <div className="text-center">
          <p
            className={`reveal-up mb-3 text-xs font-semibold tracking-[0.2em] uppercase ${dark ? "" : "text-muted-foreground"}`}
          >
            {eyebrow}
          </p>
          <BlurText text={title} className={heading} />
          {intro && (
            <p
              className={`mx-auto mt-5 max-w-prose ${dark ? "text-stage-muted-foreground" : "text-muted-foreground"}`}
            >
              {intro}
            </p>
          )}
        </div>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

/** Three-step wave dotted connector between the step medallions. */
function StepFlowPath() {
  return (
    <svg
      viewBox="0 0 900 64"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute top-[52px] right-0 left-0 z-0 hidden h-14 w-full -translate-y-1/2 md:block"
      fill="none"
    >
      <path
        d="M150 32 Q 300 -8, 450 32 T 750 32"
        stroke="var(--stage-foreground)"
        strokeOpacity="0.35"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="flow-march"
      />
    </svg>
  );
}

/** Three circular medallions connected by an animated wave dotted line. */
export function HowItWorksSteps({ steps }: { steps: StepItem[] }) {
  return (
    <div className="relative mt-4">
      <StepFlowPath />
      <ol className="relative z-10 grid gap-8 md:grid-cols-3">
        {steps.map((step, i) => {
          const Icon = step.icon;
          return (
            <li
              key={step.title}
              className="reveal-up flex flex-col items-center text-center"
            >
              <div className="relative mx-auto grid size-[104px] place-items-center">
                <span
                  aria-hidden="true"
                  className="flow-ring absolute inset-0 rounded-full border-2 border-stage-foreground/35"
                  style={{ animationDelay: `${i * 0.6}s` }}
                />
                <span className="grid size-[84px] place-items-center rounded-full border border-stage-foreground/25 bg-stage text-stage-foreground shadow-lg">
                  <Icon size={30} strokeWidth={1.6} aria-hidden="true" />
                </span>
                <span
                  aria-hidden="true"
                  className="absolute top-1 -right-1 grid size-8 place-items-center rounded-full bg-stage-foreground font-heading text-xs font-extrabold text-stage tabular-nums ring-4 ring-stage-deep"
                >
                  {i + 1}
                </span>
              </div>
              <span className="mt-5 text-xs font-bold tracking-[0.2em] text-stage-muted-foreground uppercase">
                Step {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 text-xl font-extrabold uppercase">
                {step.title}
              </h3>
              <p className="mt-2 max-w-[26ch] text-sm leading-relaxed text-stage-muted-foreground">
                {step.text}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function FeatureColumn({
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

/** Gallery CTA card paired with 6 square photos. */
export function SportGallery({
  ctaTitle,
  ctaText,
  photos,
  sportSlug,
  online,
  about,
}: {
  ctaTitle: string;
  ctaText: string;
  photos: GalleryPhoto[];
  sportSlug: string;
  online: boolean;
  about: string;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-4">
      <div className="on-stage reveal-up flex flex-col justify-end gap-4 rounded-lg bg-stage p-6 text-stage-foreground sm:p-8">
        <h3 className="text-2xl font-extrabold uppercase">{ctaTitle}</h3>
        <p className="text-stage-muted-foreground">{ctaText}</p>
        {online ? (
          <BookButton sport={sportSlug} className="w-fit" />
        ) : (
          <InfoCallButton about={about} className="w-fit" />
        )}
      </div>
      <ul className="grid grid-cols-2 gap-4 lg:col-span-3 lg:grid-cols-3">
        {photos.map((photo, i) => (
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
  );
}

/** Featured dark or standard light pricing card following landing-page-design rules. */
export function SportPriceCard({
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
  return (
    <article
      className={
        featured
          ? "on-stage reveal-up flex h-full flex-col rounded-2xl border border-stage-foreground/20 bg-stage p-6 text-stage-foreground transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 sm:p-8"
          : "reveal-up flex h-full flex-col rounded-2xl border bg-card p-6 text-card-foreground transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 sm:p-8"
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={
            featured
              ? "rounded-full bg-stage-foreground px-3 py-1 text-xs font-semibold text-stage"
              : "rounded-full bg-sport-padel-bg px-3 py-1 text-xs font-semibold text-sport-padel"
          }
        >
          {badge}
        </span>
        <span
          className={`text-xs font-semibold tracking-widest uppercase ${featured ? "text-stage-muted-foreground" : "text-muted-foreground"}`}
        >
          {meta}
        </span>
      </div>

      <h3 className="mt-4 text-2xl font-bold text-balance uppercase">
        {title}
      </h3>

      <div className="mt-4">
        <span
          className={`block text-xs font-semibold tracking-widest uppercase ${featured ? "text-stage-muted-foreground" : "text-muted-foreground"}`}
        >
          {priceLabel}
        </span>
        <p className="mt-1 flex items-baseline gap-2 font-heading">
          <span className="text-4xl font-bold tabular-nums">
            {anchorPaths && anchorPaths.length > 0 ? (
              <LivePrice paths={anchorPaths} />
            ) : (
              formatBdt(anchorFixed ?? 0)
            )}
          </span>
          <span
            className={`text-sm font-medium ${featured ? "text-stage-muted-foreground" : "text-muted-foreground"}`}
          >
            {anchorUnit}
          </span>
        </p>
      </div>

      <p
        className={`mt-3 text-sm text-pretty ${featured ? "text-stage-muted-foreground" : "text-muted-foreground"}`}
      >
        {summary}
      </p>

      <dl
        className={
          featured
            ? "mt-6 space-y-3 rounded-lg border border-stage-foreground/15 bg-stage-deep p-4 text-sm"
            : "mt-6 space-y-3 rounded-lg border bg-secondary p-4 text-sm"
        }
      >
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-baseline justify-between gap-3"
          >
            <dt
              className={`font-medium ${featured ? "text-stage-foreground" : "text-secondary-foreground"}`}
            >
              {row.label}{" "}
              <span
                className={`font-normal ${featured ? "text-stage-muted-foreground" : "text-muted-foreground"}`}
              >
                ({row.unit})
              </span>
            </dt>
            <dd
              className={`font-semibold whitespace-nowrap tabular-nums ${featured ? "text-stage-foreground" : ""}`}
            >
              {typeof row.price === "number" ? (
                formatBdt(row.price)
              ) : (
                <LivePrice paths={[row.price]} />
              )}
            </dd>
          </div>
        ))}
      </dl>

      <ul className="mt-6 space-y-3 text-sm">
        {highlights.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <span
              className={
                featured
                  ? "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-stage-foreground/15 text-stage-foreground"
                  : "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-sport-padel-bg text-sport-padel"
              }
            >
              <Check size={12} strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span
              className={`text-pretty ${featured ? "text-stage-muted-foreground" : "text-muted-foreground"}`}
            >
              {item}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-6">
        {online ? (
          <BookButton
            sport={sportSlug}
            className="w-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]"
          />
        ) : (
          <a
            href={`tel:${siteConfig.phone}`}
            aria-label={`Call for information about ${callAbout}`}
            className={
              featured
                ? "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-stage-foreground px-6 text-sm font-semibold text-stage transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-stage-foreground/85 active:scale-[0.98]"
                : "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-input bg-background px-6 text-sm font-semibold text-foreground transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-secondary active:scale-[0.98]"
            }
          >
            <Phone size={15} aria-hidden="true" />
            Call for information
          </a>
        )}
      </div>
    </article>
  );
}

/** Shared upcoming events section. */
export function SportEventsSection({ events }: { events: PadelEvent[] }) {
  return (
    <Section
      tone="navy"
      eyebrow="Upcoming events"
      title="Join in on court"
      intro="Sample events for the prototype. Call us for what is on."
    >
      <ul className="grid gap-4 md:grid-cols-3">
        {events.map((event) => (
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
                <p className="mt-1 text-sm font-semibold text-stage-muted-foreground">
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
  );
}

/** Shared testimonials section. */
export function SportTestimonialsSection({
  eyebrow,
  title,
  items,
}: {
  eyebrow: string;
  title: string;
  items: Testimonial[];
}) {
  return (
    <Section
      tone="light"
      eyebrow={eyebrow}
      title={title}
      intro="Sample reviews for the prototype. Names are invented."
    >
      <TestimonialCarousel items={items} />
    </Section>
  );
}

/** Shared blog cards + centered All posts button. */
export function SportBlogSection() {
  return (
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
      <div className="mt-8 flex justify-center">
        <Link
          href="/blog"
          className="inline-flex h-11 items-center rounded-full border border-foreground/30 px-6 text-sm font-semibold hover:bg-foreground/10"
        >
          All posts
        </Link>
      </div>
    </Section>
  );
}

/** Centered bottom navigation across the other sport pages. */
export function OtherSportsNav({ currentSlug }: { currentSlug: string }) {
  return (
    <nav
      aria-label="Other sports"
      className="on-stage bg-stage-deep py-14 text-stage-foreground"
    >
      <div className={wrap}>
        <h2 className="mb-6 text-center font-sans text-xs font-semibold tracking-[0.2em] uppercase">
          Other sports
        </h2>
        <ul className="flex flex-wrap justify-center gap-3">
          {sportPages
            .filter((other) => other.slug !== currentSlug)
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
  );
}

/** Coaches: invented sample people, initials instead of photos. */
export function SportCoachesSection({
  coaches,
  about,
}: {
  coaches: Coach[];
  about: string;
}) {
  return (
    <Section
      tone="navy"
      eyebrow="Coaching"
      title="Meet your coach"
      intro="Sample coaches for the prototype. Call us to match you with the right one."
    >
      <ul className="grid gap-4 md:grid-cols-3">
        {coaches.map((coach) => (
          <li key={coach.name} className="reveal-up">
            <TiltCard
              maxTilt={5}
              hoverScale={1.02}
              wrapperClassName="h-full"
              className="flex h-full flex-col gap-4 border-stage-foreground/20 bg-stage-deep p-6 text-stage-foreground"
            >
              <span
                aria-hidden="true"
                className="flex size-16 items-center justify-center rounded-full bg-stage-foreground font-heading text-2xl font-extrabold text-stage"
              >
                {coach.name.slice(-1)}
              </span>
              <div>
                <h3 className="text-lg font-extrabold uppercase">
                  {coach.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-stage-muted-foreground">
                  {coach.role}
                </p>
                <p className="mt-2 text-sm text-stage-muted-foreground">
                  {coach.focus}
                </p>
              </div>
            </TiltCard>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex justify-center">
        <InfoCallButton about={about} />
      </div>
    </Section>
  );
}

/** FAQ accordion built on native details, so it works without client JS. */
export function SportFaqSection({ faqs }: { faqs: Faq[] }) {
  return (
    <Section
      tone="tint"
      eyebrow="FAQ"
      title="Answers before you ask"
      intro="Quick answers about booking and playing."
    >
      <div className="mx-auto max-w-3xl divide-y rounded-xl border bg-card">
        {faqs.map((faq) => (
          <details key={faq.question} className="group px-6 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded font-heading text-lg font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
              {faq.question}
              <ChevronDown
                aria-hidden="true"
                className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <p className="mt-3 text-muted-foreground">{faq.answer}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

/** Closing booking band. */
export function SportCtaBand({
  sportSlug,
  about,
  title,
  text,
  online = true,
}: {
  online?: boolean;
  sportSlug: string;
  about: string;
  title: string;
  text: string;
}) {
  return (
    <section className="on-stage bg-stage-deep py-20 text-center text-stage-foreground sm:py-28">
      <div className={wrap}>
        <h2 className="text-4xl font-extrabold uppercase sm:text-6xl">
          {title}
        </h2>
        <p className="mx-auto mt-4 max-w-prose text-stage-muted-foreground">
          {text}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {online && <BookButton sport={sportSlug} />}
          <InfoCallButton about={about} />
        </div>
      </div>
    </section>
  );
}
