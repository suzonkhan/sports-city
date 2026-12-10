"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";

import { BlurText } from "@/components/motion/blur-text";

export type CloudCard = {
  src: string;
  /** Position across the stage, -1 (left edge) to 1 (right edge). */
  x: number;
  /** Position down the stage, -1 (top edge) to 1 (bottom edge). */
  y: number;
  /** Where on the scroll the card appears, 0 to 1. Later cards come in later. */
  start: number;
  /** Focal point of the photo inside the card. */
  position?: string;
  /** Transparent cut-outs sit on a tinted tile. */
  cutout?: boolean;
};

// Clipped corners, so the cards read as a set rather than stock photos.
const cuts = [
  "polygon(0 0, 90% 0, 100% 8%, 100% 100%, 0 100%)",
  "polygon(0 0, 100% 0, 100% 100%, 10% 100%, 0 92%)",
  "polygon(10% 0, 100% 0, 100% 100%, 0 100%, 0 7%)",
  "polygon(10% 0, 100% 0, 100% 92%, 90% 100%, 0 100%, 0 8%)",
];

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * A pinned stage. As the page scrolls, player cards drift out of the distance
 * toward the viewer around the headline. With reduced motion the cards sit
 * still in a grid and nothing is pinned.
 */
export function CommunityCloud({
  eyebrow,
  title,
  text,
  cards,
  children,
}: {
  eyebrow: string;
  title: string;
  text: string;
  cards: CloudCard[];
  children?: React.ReactNode;
}) {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
  const sectionRef = useRef<HTMLElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const field = fieldRef.current;
    if (reduced || !section || !field) return;
    const nodes = Array.from(field.children) as HTMLElement[];

    let frame = 0;
    const draw = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const progress = clamp(-rect.top / Math.max(travel, 1));
      const halfW = field.clientWidth / 2;
      const halfH = field.clientHeight / 2;

      nodes.forEach((node, i) => {
        const card = cards[i];
        // 0 = far away, 1 = passing the viewer.
        const t = (progress - card.start * 0.55) / 0.45;
        const scale = 0.3 + clamp(t) * 1.1;
        const fadeIn = clamp(t / 0.2);
        const fadeOut = clamp((1 - t) / 0.2);
        const opacity = t <= 0 ? 0 : Math.min(fadeIn, fadeOut);
        node.style.opacity = String(opacity);
        node.style.transform = `translate3d(${card.x * halfW * (0.35 + clamp(t) * 0.9)}px, ${card.y * halfH * (0.35 + clamp(t) * 0.9)}px, 0) translate(-50%, -50%) scale(${scale})`;
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [reduced, cards]);

  const copy = (
    <div className="relative z-20 mx-auto flex max-w-2xl flex-col items-center px-4 text-center">
      <p className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        <span
          aria-hidden="true"
          className="h-px w-10 bg-stage dark:bg-stage-foreground/50"
        />
        {eyebrow}
      </p>
      <BlurText
        as="h2"
        trigger="inView"
        text={title}
        className="text-4xl leading-[0.95] font-extrabold uppercase sm:text-5xl lg:text-6xl"
      />
      <p className="mt-5 max-w-md text-pretty text-muted-foreground sm:text-lg">
        {text}
      </p>
      {children && <div className="mt-8">{children}</div>}
    </div>
  );

  if (reduced) {
    return (
      <section
        aria-label={title}
        className="relative bg-background px-4 py-20 sm:py-28"
      >
        {copy}
        <ul
          aria-hidden="true"
          className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-4 sm:grid-cols-4"
        >
          {cards.slice(0, 8).map((card, i) => (
            <li
              key={`${card.src}-${i}`}
              className="relative aspect-[4/5] overflow-hidden bg-muted"
              style={{ clipPath: cuts[i % cuts.length] }}
            >
              <Image
                src={card.src}
                alt=""
                fill
                sizes="(min-width: 640px) 20vw, 45vw"
                className={card.cutout ? "object-contain" : "object-cover"}
                style={{ objectPosition: card.position }}
              />
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-label={title}
      className="relative h-[320svh] bg-background"
    >
      <div className="sticky top-0 grid h-svh place-items-center overflow-hidden">
        <div
          ref={fieldRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          {cards.map((card, i) => (
            <div
              key={`${card.src}-${i}`}
              className="absolute top-1/2 left-1/2 aspect-[4/5] w-[clamp(6.5rem,15vw,13rem)] overflow-hidden bg-muted opacity-0 will-change-transform"
              style={{ clipPath: cuts[i % cuts.length] }}
            >
              <Image
                src={card.src}
                alt=""
                fill
                sizes="15vw"
                loading="eager"
                className={card.cutout ? "object-contain" : "object-cover"}
                style={{ objectPosition: card.position }}
              />
            </div>
          ))}
        </div>
        {copy}
      </div>
    </section>
  );
}
