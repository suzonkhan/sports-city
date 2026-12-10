"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { BlurText } from "@/components/motion/blur-text";
import type { Testimonial } from "@/data/padel-content";

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// Clipped bottom corner on the side the message "comes from".
const cutLeft =
  "polygon(0 0, 100% 0, 100% 100%, 14px 100%, 0 calc(100% - 14px))";
const cutRight =
  "polygon(0 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%)";

const tilts = [-4, 3, -3, 4, -2, 3];

function initials(name: string) {
  return name.slice(-1).toUpperCase();
}

/**
 * Reviews as text messages. The stage stays pinned while the page scrolls and
 * each message arrives in turn, pushing the thread up. With reduced motion
 * nothing is pinned and every message is already there.
 */
export function ReviewsChat({
  title,
  lead,
  items,
  children,
}: {
  title: string;
  lead: string;
  items: Testimonial[];
  children?: React.ReactNode;
}) {
  const still = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
  const sectionRef = useRef<HTMLElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [count, setCount] = useState(1);
  const [offset, setOffset] = useState(0);

  const shown = still ? items.length : count;

  // How many messages have arrived, from how far the section has scrolled.
  useEffect(() => {
    const section = sectionRef.current;
    if (still || !section) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const travel = Math.max(rect.height - window.innerHeight, 1);
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      setCount(Math.min(items.length, 1 + Math.floor(progress * items.length)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [still, items.length]);

  // Keep the newest message in view by moving the thread up.
  useEffect(() => {
    if (still) return;
    const place = () => {
      const win = windowRef.current;
      const last = listRef.current?.children[shown - 1] as
        HTMLElement | undefined;
      if (!win || !last) return;
      const bottom = last.offsetTop + last.offsetHeight + 24;
      setOffset(Math.max(0, bottom - win.clientHeight));
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [shown, still]);

  const head = (
    <div className="flex flex-col items-start text-left">
      <BlurText
        as="h2"
        trigger="inView"
        text={title}
        className="max-w-[12ch] text-4xl leading-[0.96] font-extrabold uppercase sm:text-5xl lg:text-6xl"
      />
      <p className="mt-5 max-w-[34ch] text-pretty text-muted-foreground sm:text-lg">
        {lead}
      </p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  );

  const thread = (
    <ol
      ref={listRef}
      aria-label="Reviews"
      className="mx-auto flex w-full max-w-2xl flex-col gap-7 py-6 transition-transform duration-700 ease-out motion-reduce:transition-none"
      style={{ transform: still ? undefined : `translateY(${-offset}px)` }}
    >
      {items.map((item, i) => {
        const right = i % 2 === 1;
        const arrived = i < shown;
        const accent = i % 3 === 1;
        return (
          <li
            key={item.name}
            className={`flex max-w-[82%] sm:max-w-[72%] ${right ? "self-end" : "self-start"}`}
          >
            <figure
              className={`transition-[transform,opacity] duration-700 ease-out motion-reduce:transition-none ${
                arrived ? "opacity-100" : "opacity-0"
              }`}
              style={{
                transformOrigin: right ? "100% 100%" : "0% 100%",
                transform: arrived
                  ? "none"
                  : `translateY(40px) rotate(${tilts[i % tilts.length]}deg) scale(0.85)`,
              }}
            >
              <blockquote
                className={`px-5 py-4 text-base leading-snug sm:text-lg ${
                  accent
                    ? "on-stage bg-stage text-stage-foreground"
                    : "on-stage bg-stage-deep text-stage-foreground"
                }`}
                style={{ clipPath: right ? cutRight : cutLeft }}
              >
                <p>{item.quote}</p>
              </blockquote>
              <figcaption
                className={`mt-2 flex items-center gap-2 text-xs text-muted-foreground ${
                  right ? "justify-end" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 place-items-center rounded-full bg-muted font-heading text-sm font-bold text-foreground"
                >
                  {initials(item.name)}
                </span>
                <span className="font-semibold text-foreground">
                  {item.name}
                </span>
                <span>{item.role}</span>
              </figcaption>
            </figure>
          </li>
        );
      })}
    </ol>
  );

  if (still) {
    return (
      <section
        aria-label={title}
        className="relative bg-background px-4 py-20 sm:px-8 sm:py-28"
      >
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[4fr_8fr]">
          {head}
          {thread}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-label={title}
      className="relative bg-background"
      style={{ height: `calc(100svh * ${1 + items.length * 0.3})` }}
    >
      <div className="sticky top-0 mx-auto grid h-svh max-w-7xl grid-rows-[auto_1fr] gap-6 px-4 pt-28 sm:px-8 lg:grid-cols-[4fr_8fr] lg:grid-rows-1 lg:gap-12 lg:pt-32">
        {head}
        <div
          ref={windowRef}
          className="min-h-0 overflow-hidden [mask-image:linear-gradient(transparent_0,black_40px,black_calc(100%-16px),transparent_100%)]"
        >
          {thread}
        </div>
      </div>
    </section>
  );
}
