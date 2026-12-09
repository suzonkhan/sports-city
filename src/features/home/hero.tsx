"use client";

import { Pause, Play } from "lucide-react";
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

export function Hero() {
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
      <video
        ref={videoRef}
        className="absolute inset-0 size-full object-cover"
        poster="/media/futsal.webp"
        preload="none"
        muted
        loop
        playsInline
        aria-hidden="true"
        tabIndex={-1}
      >
        <source src={siteConfig.heroVideo} type="video/mp4" />
      </video>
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
          <span aria-hidden="true" className="h-px w-10 bg-electric-bright" />
          Bashundhara, Dhaka
        </p>
        <BlurText
          as="h1"
          trigger="mount"
          text="Your game is on"
          className="max-w-3xl text-5xl leading-[0.95] font-extrabold uppercase sm:text-7xl lg:text-8xl"
        />
        <p className="mt-5 max-w-xl text-base sm:text-lg">
          Futsal, football, padel and indoor courts at ABG Sports City, with a
          pool for afterwards. Open {siteConfig.hours}.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <BookButton />
          <Button
            asChild
            size="lg"
            className="rounded-full bg-stage-foreground px-8 text-stage hover:bg-stage-foreground/85"
          >
            <a href="#sports">See courts and prices</a>
          </Button>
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
        </div>
      </div>

      <SportsTicker paused={!playing} />
    </section>
  );
}
