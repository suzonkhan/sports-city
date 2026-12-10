"use client";

import { useEffect, useRef } from "react";

import { BlurText } from "@/components/motion/blur-text";

const motionQuery = "(prefers-reduced-motion: reduce)";

/**
 * A full-screen closing call to action over a looping background video. The
 * video plays only while on screen, and never for people who asked for less
 * motion or less data: they get the still.
 */
export function VideoCta({
  title,
  text,
  video,
  poster,
  tagLeft,
  tagRight,
  children,
}: {
  title: string;
  text: string;
  video: string;
  poster: string;
  tagLeft?: string;
  tagRight?: string;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { connection } = navigator as { connection?: { saveData?: boolean } };
    if (window.matchMedia(motionQuery).matches || connection?.saveData) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      aria-label={title}
      className="on-stage relative isolate grid min-h-svh place-items-center overflow-hidden bg-stage-deep px-4 py-28 text-center text-stage-foreground sm:px-8"
    >
      <video
        ref={ref}
        className="absolute inset-0 -z-20 size-full object-cover"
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
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-stage-deep/55"
      />

      {tagLeft && (
        <p className="absolute top-8 left-4 text-xs font-semibold tracking-[0.2em] uppercase sm:left-8">
          {tagLeft}
        </p>
      )}
      {tagRight && (
        <p className="absolute top-8 right-4 text-right text-xs font-semibold tracking-[0.2em] uppercase sm:right-8">
          {tagRight}
        </p>
      )}

      <div className="mx-auto grid max-w-4xl justify-items-center gap-6 sm:gap-8">
        <BlurText
          as="h2"
          trigger="inView"
          text={title}
          className="text-5xl leading-[0.92] font-extrabold uppercase sm:text-7xl lg:text-8xl"
        />
        <p className="max-w-md text-pretty sm:text-lg">{text}</p>
        {children && (
          <div className="flex flex-wrap justify-center gap-3">{children}</div>
        )}
      </div>
    </section>
  );
}
