import Link from "next/link";

import { CountUp } from "@/components/motion/count-up";
import { BookButton, InfoCallButton } from "@/components/shared/actions";
import {
  padelFaqs,
  padelFeatures,
  padelGallery,
  padelTestimonials,
} from "@/data/padel-content";
import type { SportPage } from "@/data/sports";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { PadelPriceCard } from "@/features/sports/padel-price-card";
import { WhyPlayHere } from "@/features/sports/why-play-here";
import { Hero } from "@/features/home/hero";
import { FaqSplit } from "@/features/sports/faq-split";
import { ReviewsChat } from "@/features/sports/reviews-chat";
import { VideoCta } from "@/features/sports/video-cta";
import { GalleryMap, type GalleryItem } from "@/features/sports/gallery-map";
import {
  CommunityCloud,
  type CloudCard,
} from "@/features/sports/community-cloud";
import { Section, SportBlogSection } from "@/features/sports/sport-sections";

/** Sample stills for the prototype. Real player photos to come. */
const communityCards: CloudCard[] = [
  { src: "/media/padel.webp", x: -0.62, y: -0.55, start: -0.55 },
  { src: "/media/coaching.webp", x: 0.6, y: -0.4, start: -0.45 },
  {
    src: "/media/padel-player.png",
    x: -0.8,
    y: 0.25,
    start: -0.35,
    cutout: true,
  },
  { src: "/media/indoor-hall.webp", x: 0.75, y: 0.5, start: -0.25 },
  { src: "/media/venue-night.webp", x: -0.35, y: 0.85, start: -0.15 },
  {
    src: "/media/padel.webp",
    x: 0.25,
    y: -0.75,
    start: 0.05,
    position: "right bottom",
  },
  {
    src: "/media/padel-player.png",
    x: 0.9,
    y: -0.1,
    start: 0.15,
    cutout: true,
  },
  { src: "/media/coaching.webp", x: -0.55, y: 0.55, start: 0.25 },
  {
    src: "/media/indoor-hall.webp",
    x: 0.4,
    y: 0.2,
    start: 0.35,
    position: "left",
  },
  { src: "/media/venue-night.webp", x: -0.9, y: -0.3, start: 0.45 },
  { src: "/media/padel.webp", x: 0.1, y: 0.95, start: 0.5 },
  { src: "/media/coaching.webp", x: 0.55, y: 0.75, start: 0.55 },
];

/** Stills and short clips from the venue video, cropped differently. Real media to come. */
const galleryItems: GalleryItem[] = [
  ...padelGallery.slice(0, 3),
  {
    src: "/media/futsal.webp",
    alt: "Clip from the venue video",
    video: siteConfig.heroVideo,
    position: "20% 50%",
  },
  ...padelGallery.slice(3, 5),
  {
    src: "/media/futsal.webp",
    alt: "Clip from the venue video, wider view",
    video: siteConfig.heroVideo,
    position: "70% 40%",
  },
  padelGallery[5],
  {
    src: "/media/futsal.webp",
    alt: "Clip from the venue video, close view",
    video: siteConfig.heroVideo,
    position: "50% 70%",
  },
];

/** The padel page: courts first, then how to book, coaching and the academy. */
export function PadelLanding({ sport }: { sport: SportPage }) {
  const slots = (sport.slotTimes ?? "").split(/,\s*|\s+and\s+/);
  const [courtHire, coaching, academy] = sport.prices;

  return (
    <>
      <Hero
        eyebrow="Book online"
        title="Padel at ABG Sports City"
        summary="Indoor and outdoor doubles courts, 90-minute slots, coaching and an academy. Choose your time and book it in a minute."
        poster={sport.image}
        video=""
        ticker={false}
        actions={
          <>
            <BookButton sport={sport.slug} />
            <InfoCallButton about="padel" />
          </>
        }
      />
      {/* Slides over the pinned hero. */}
      <div className="relative z-10">
        <Section
          tone="tint"
          eyebrow="Why play here"
          title="Built for players"
          intro="What you get on a padel visit to ABG Sports City."
        >
          <WhyPlayHere
            left={padelFeatures.left}
            right={padelFeatures.right}
            image="/media/padel-player.png"
            imageAlt="A padel player hitting a yellow ball"
          />
        </Section>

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

        <CommunityCloud
          eyebrow="Padel community"
          title="Meet the padel player community"
          text="Weekly regulars, first-timers and match-night rivals. Pick your slot and join them on court."
          cards={communityCards}
        >
          <BookButton sport={sport.slug} />
        </CommunityCloud>

        <GalleryMap
          eyebrow="Gallery"
          title="On court at ABG"
          text="Tap a photo or use the zoom button, then drag to wander through the venue."
          photos={galleryItems}
        />

        <Section
          tone="tint"
          eyebrow="Prices"
          title="Courts, coaching, academy"
          intro="Pick a court slot online, or call us to arrange coaching and academy training. All prices in BDT."
        >
          <div className="grid items-stretch gap-6 lg:grid-cols-3">
            <PadelPriceCard
              index={0}
              featured
              badge="Book online"
              meta="90 minute slots"
              title={courtHire.title}
              priceLabel="From"
              anchorPaths={["padelIndoor", "padelOutdoor"]}
              anchorUnit="/ 90 min slot"
              summary="Reserve an indoor or outdoor doubles court up to 14 days ahead and add rackets at checkout."
              rows={courtHire.rows}
              highlights={[
                "Instant online confirmation",
                "Add up to 4 rackets at checkout",
                "Optional ball cans available",
              ]}
              online
              sportSlug={sport.slug}
              callAbout="padel"
            />

            <PadelPriceCard
              index={1}
              badge="Enquiry only"
              meta="1 hour session"
              title="Padel coaching"
              priceLabel="From"
              anchorFixed={
                typeof coaching.rows[0]?.price === "number"
                  ? coaching.rows[0].price
                  : 7000
              }
              anchorUnit="/ 1 hour"
              summary="Private and small group coaching tailored to your pace. Share your group size when you call."
              rows={coaching.rows}
              highlights={[
                "Private 1 to 1 or up to 4 players",
                "Flexible weekday and weekend times",
              ]}
              online={false}
              sportSlug={sport.slug}
              callAbout="padel coaching"
            />

            <PadelPriceCard
              index={2}
              badge="Enquiry only"
              meta="2 classes a week"
              title="Padel academy"
              priceLabel="Monthly"
              anchorFixed={
                typeof academy.rows[1]?.price === "number"
                  ? academy.rows[1].price
                  : 5000
              }
              anchorUnit="/ month"
              summary="Structured weekly training across two classes a week, plus a one time admission fee."
              rows={academy.rows}
              highlights={[
                "Two structured sessions every week",
                "Build fundamentals and match play",
              ]}
              online={false}
              sportSlug={sport.slug}
              callAbout="padel academy"
            />
          </div>
          <p className="mt-6 rounded-xl border bg-card px-6 py-4 text-center text-sm text-pretty text-muted-foreground">
            All prices are in BDT. Court bookings can be rescheduled online once
            up to 24 hours before start time. Outdoor singles courts, coaching
            and academy spots are arranged by phone.
          </p>
        </Section>

        <ReviewsChat
          title="What players text us after a match"
          lead="Played here? Tell us how it went. The desk reads every one."
          items={padelTestimonials}
        >
          <Button
            asChild
            size="lg"
            className="rounded-full bg-stage px-8 text-stage-foreground hover:bg-stage-deep"
          >
            <Link href="/contact">Send a review</Link>
          </Button>
        </ReviewsChat>
        <FaqSplit faqs={padelFaqs} caption="Answers before you ask">
          <BookButton sport={sport.slug} />
        </FaqSplit>
        <VideoCta
          title="Court is free. Take it."
          text="Pick a 90-minute slot and book in a minute."
          video={siteConfig.heroVideo}
          poster="/media/padel.webp"
          tagLeft={`Open ${siteConfig.hours}`}
          tagRight="Bashundhara, Dhaka"
        >
          <BookButton sport={sport.slug} />
          <InfoCallButton about="padel" />
        </VideoCta>
        <SportBlogSection />
      </div>
    </>
  );
}
