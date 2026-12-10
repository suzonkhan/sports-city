"use client";

import { Pause, Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { BlurText } from "@/components/motion/blur-text";
import { BookButton } from "@/components/shared/actions";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { SportsTicker } from "@/features/home/sports-ticker";

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** No autoplay for people who asked for less motion or less data. */
function mayAutoplay() {
  const { connection } = navigator as { connection?: { saveData?: boolean } };
  return !window.matchMedia(motionQuery).matches && !connection?.saveData;
}

type HeroProps = {
  eyebrow?: string;
  title?: string;
  summary?: React.ReactNode;
  /** Still image shown until the video plays, or alone when there is no video. */
  poster?: string;
  /** Looping background video. Pass an empty string for a still hero. */
  video?: string;
  /** The sports strip along the bottom edge. */
  ticker?: boolean;
  /** Replaces the default buttons. */
  actions?: React.ReactNode;
};

export function Hero({
  eyebrow = "Bashundhara, Dhaka",
  title = "Your game is on",
  summary = `Futsal, football, padel and indoor courts at ABG Sports City, with a pool for afterwards. Open ${siteConfig.hours}.`,
  poster = "/media/futsal.webp",
  video = siteConfig.heroVideo,
  ticker = true,
  actions,
}: HeroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const autoplay = useSyncExternalStore(subscribe, mayAutoplay, () => false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? autoplay;

  // Play only while wanted and not yet covered by the next section.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const sync = () => {
      if (playing && window.scrollY < window.innerHeight) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, [playing]);

  return (
    <section
      aria-label="Welcome"
      // The page slides over the pinned hero, so focus has to bring it back.
      onFocus={() => {
        if (window.scrollY > 0) window.scrollTo({ top: 0 });
      }}
      className="on-stage relative top-0 flex h-svh min-h-[40rem] flex-col justify-end overflow-hidden bg-stage-deep text-stage-foreground [@media(min-height:640px)]:sticky"
    >
      {video ? (
        <video
          ref={videoRef}
          className="absolute inset-0 size-full object-cover"
          poster={poster}
          preload="none"
          muted
          loop
          playsInline
          aria-hidden="true"
          tabIndex={-1}
        >
          <source src={video} type="video/mp4" />
        </video>
      ) : (
        <Image
          src={poster}
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
      )}
      {/* Scrims keep the text readable over bright footage. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-r from-stage-deep/85 via-stage-deep/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-stage-deep via-transparent to-stage-deep/50"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 pb-8 sm:px-8 sm:pb-12">
        <p className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase sm:text-sm">
          <span
            aria-hidden="true"
            className="h-px w-10 bg-stage-foreground/50"
          />
          {eyebrow}
        </p>
        <BlurText
          as="h1"
          trigger="mount"
          text={title}
          className="max-w-3xl text-5xl leading-[0.95] font-extrabold uppercase sm:text-7xl lg:text-8xl"
        />
        <p className="mt-5 max-w-xl text-base sm:text-lg">{summary}</p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {actions ?? (
            <>
              <BookButton />
              <Button
                asChild
                size="lg"
                className="rounded-full bg-stage-foreground px-8 text-stage hover:bg-stage-foreground/85"
              >
                <a href="#sports">See courts and prices</a>
              </Button>
            </>
          )}
          {video && (
            <button
              type="button"
              onClick={() => setChoice(!playing)}
              aria-label={playing ? "Pause video" : "Play video"}
              className="ml-auto grid size-11 place-items-center rounded-full border border-stage-foreground/40 hover:bg-stage-foreground/10"
            >
              {playing ? (
                <Pause aria-hidden="true" className="size-4" />
              ) : (
                <Play aria-hidden="true" className="size-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {ticker && <SportsTicker paused={!playing} />}
    </section>
  );
}
