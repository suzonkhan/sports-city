import Link from "next/link";

import { CountUp } from "@/components/motion/count-up";
import { BookButton, InfoCallButton } from "@/components/shared/actions";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import type { RatePath } from "@/data/rates";
import { sportLandingContent } from "@/data/sport-content";
import { sportExtras } from "@/data/sport-extras";
import type { SportPage } from "@/data/sports";
import { Hero } from "@/features/home/hero";
import { CommunityCloud } from "@/features/sports/community-cloud";
import { FaqSplit } from "@/features/sports/faq-split";
import { GalleryMap } from "@/features/sports/gallery-map";
import { PadelPriceCard } from "@/features/sports/padel-price-card";
import { ReviewsChat } from "@/features/sports/reviews-chat";
import { Section, SportBlogSection } from "@/features/sports/sport-sections";
import { VideoCta } from "@/features/sports/video-cta";
import { WhyPlayHere } from "@/features/sports/why-play-here";

/** Landing page shared by all non-padel sports, matching PadelLanding. */
export function SportLanding({ sport }: { sport: SportPage }) {
  const content = sportLandingContent[sport.slug];
  if (!content) return null;

  const faqs = sportExtras[sport.slug]?.faqs ?? [];
  const callAction = (
    <InfoCallButton
      about={sport.name.toLowerCase()}
      className="bg-stage text-stage-foreground hover:bg-stage-deep"
    />
  );

  return (
    <>
      <Hero
        eyebrow={sport.online ? "Book online" : "Call for information"}
        title={content.heroTitle}
        summary={content.heroSummary}
        poster={sport.image}
        video=""
        ticker={false}
        actions={
          <>
            {sport.online && <BookButton sport={sport.slug} />}
            <InfoCallButton about={sport.name.toLowerCase()} />
          </>
        }
      />

      {/* Slides over the pinned hero. */}
      <div className="relative z-10">
        <Section
          tone="tint"
          eyebrow={content.features.eyebrow}
          title={content.features.title}
          intro={content.features.intro}
        >
          <WhyPlayHere
            left={content.features.left}
            right={content.features.right}
            image={content.features.image}
            imageAlt={content.features.imageAlt}
          />
        </Section>

        {content.stats && content.stats.length > 0 && (
          <section
            aria-label={`${sport.name} at a glance`}
            className="on-stage relative bg-stage text-stage-foreground"
          >
            <dl className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-4">
              {content.stats.map((item) => (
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
        )}

        <CommunityCloud
          eyebrow={content.community.eyebrow}
          title={content.community.title}
          text={content.community.text}
          cards={content.community.cards}
        >
          {sport.online ? <BookButton sport={sport.slug} /> : callAction}
        </CommunityCloud>

        <GalleryMap
          eyebrow="Gallery"
          title={content.gallery.title}
          text={content.gallery.text}
          photos={content.gallery.photos}
        />

        {sport.prices.length > 0 && content.prices && (
          <Section
            tone="tint"
            eyebrow="Prices"
            title={content.prices.title}
            intro={content.prices.intro}
          >
            <div
              className={
                sport.prices.length === 1
                  ? "mx-auto max-w-lg"
                  : sport.prices.length === 2
                    ? "mx-auto grid max-w-4xl items-stretch gap-6 lg:grid-cols-2"
                    : "grid items-stretch gap-6 lg:grid-cols-3"
              }
            >
              {sport.prices.map((table, i) => {
                const cardMeta = content.prices?.cards[i];
                const primaryRows = table.rows.filter(
                  (r) => !["Locker", "Racket rental"].includes(r.label),
                );
                const anchorSource =
                  primaryRows.length > 0 ? primaryRows : table.rows;
                const ratePaths = anchorSource
                  .map((r) => r.price)
                  .filter((p): p is RatePath => typeof p === "string");
                const numericPrices = anchorSource
                  .map((r) => r.price)
                  .filter((p): p is number => typeof p === "number");
                const minNumeric =
                  numericPrices.length > 0 ? Math.min(...numericPrices) : 0;

                const cardOnline =
                  sport.online && (sport.slug !== "swimming" || i === 0);

                return (
                  <PadelPriceCard
                    key={table.title}
                    index={i}
                    featured={i === 0}
                    badge={cardOnline ? "Book online" : "Enquiry only"}
                    meta={cardMeta?.meta ?? table.rows[0]?.unit ?? "Venue rate"}
                    title={cardMeta?.title ?? table.title}
                    priceLabel={cardMeta?.priceLabel ?? "From"}
                    anchorPaths={ratePaths.length > 0 ? ratePaths : undefined}
                    anchorFixed={
                      ratePaths.length === 0 ? minNumeric : undefined
                    }
                    anchorUnit={cardMeta?.anchorUnit ?? ""}
                    summary={
                      cardMeta?.summary ??
                      table.note ??
                      (cardOnline
                        ? `Reserve ${sport.name.toLowerCase()} online up to 14 days ahead.`
                        : "Arranged directly with our venue desk by phone.")
                    }
                    rows={table.rows}
                    highlights={cardMeta?.highlights ?? []}
                    online={cardOnline}
                    sportSlug={sport.slug}
                    callAbout={`${sport.name.toLowerCase()} ${table.title.toLowerCase()}`}
                  />
                );
              })}
            </div>

            {sport.conditions && sport.conditions.length > 0 && (
              <div className="mt-6 rounded-xl border bg-card p-6 text-center">
                <h3 className="text-sm font-bold tracking-widest uppercase">
                  Before you swim
                </h3>
                <ul className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                  {sport.conditions.map((condition) => (
                    <li key={condition}>{condition}</li>
                  ))}
                </ul>
              </div>
            )}

            <p className="mt-6 rounded-xl border bg-card px-6 py-4 text-center text-sm text-pretty text-muted-foreground">
              {content.prices.policyNote}
            </p>
          </Section>
        )}

        <ReviewsChat
          title={content.reviews.title}
          lead={content.reviews.lead}
          items={content.reviews.items}
        >
          <Button
            asChild
            size="lg"
            className="rounded-full bg-stage px-8 text-stage-foreground hover:bg-stage-deep"
          >
            <Link href="/contact">Send a review</Link>
          </Button>
        </ReviewsChat>

        {faqs.length > 0 && (
          <FaqSplit faqs={faqs} caption="Answers before you ask">
            {sport.online ? <BookButton sport={sport.slug} /> : callAction}
          </FaqSplit>
        )}

        <VideoCta
          title={content.videoCta.title}
          text={content.videoCta.text}
          video={siteConfig.heroVideo}
          poster={sport.image ?? "/media/venue-night.webp"}
          tagLeft={`Open ${siteConfig.hours}`}
          tagRight="Bashundhara, Dhaka"
        >
          {sport.online && <BookButton sport={sport.slug} />}
          <InfoCallButton about={sport.name.toLowerCase()} />
        </VideoCta>

        <SportBlogSection />
      </div>
    </>
  );
}
