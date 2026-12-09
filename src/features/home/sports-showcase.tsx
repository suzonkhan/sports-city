"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useMotionValueEvent, useScroll } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { BlurText } from "@/components/motion/blur-text";
import { BookButton, InfoCallButton } from "@/components/shared/actions";
import type { SportId } from "@/config/sports";
import { sportFacts } from "@/data/venue";
import { cn } from "@/lib/utils";

const count = sportFacts.length;
/** Screen heights of scrolling for each change of sport. */
const step = 0.8;

const arrow =
  "grid size-11 shrink-0 place-items-center rounded-full border border-stage-foreground/40 hover:bg-stage-foreground/10 max-sm:hidden";

const slide =
  "duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:delay-0";

/**
 * A full screen that stays put while the page scrolls. Each step of scrolling
 * slides the next sport up over the last; scrolling back slides it down.
 */
export function SportsShowcase({
  prices,
}: {
  /** Current prices, drawn on the server. */
  prices: Partial<Record<SportId, ReactNode>>;
}) {
  const [index, setIndex] = useState(0);
  const section = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    setIndex(Math.round(progress * (count - 1)));
  });

  // Keep the chosen tab in view without moving the page.
  useEffect(() => {
    const tab = tabs.current[index];
    const rail = tab?.parentElement;
    if (tab && rail) {
      rail.scrollTo({ left: tab.offsetLeft - rail.clientWidth / 3 });
    }
  }, [index]);

  /** Choosing a sport scrolls to it, so scroll position stays the truth. */
  const select = (next: number, focus = false) => {
    const node = section.current;
    if (!node) return;
    const wrapped = (next + count) % count;
    const travel = node.offsetHeight - window.innerHeight;
    const start = window.scrollY + node.getBoundingClientRect().top;
    window.scrollTo({ top: start + (wrapped / (count - 1)) * travel });
    if (focus) tabs.current[wrapped]?.focus({ preventScroll: true });
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const next = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next, true);
  };

  return (
    <section
      ref={section}
      id="sports"
      aria-label="Courts and prices"
      className="on-stage relative bg-stage-deep text-stage-foreground"
      style={{ height: `${(1 + (count - 1) * step) * 100}svh` }}
    >
      <div className="sticky top-0 h-svh overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 pt-28 sm:px-8 [@media(max-height:500px)]:pt-24">
          <BlurText
            text="Pick your game"
            className="text-sm font-semibold tracking-[0.2em] uppercase"
          />
          <p aria-hidden="true" className="font-heading font-bold tabular-nums">
            {String(index + 1).padStart(2, "0")}
            <span className="text-stage-muted-foreground">
              {" / "}
              {String(count).padStart(2, "0")}
            </span>
          </p>
        </div>

        {sportFacts.map((item, i) => {
          const active = i === index;
          const passed = i < index;
          return (
            <div
              key={item.id}
              id={`panel-${item.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${item.id}`}
              aria-hidden={!active}
              inert={!active}
              className={cn(
                "absolute inset-0 overflow-hidden transition-[translate]",
                slide,
                !active && (passed ? "-translate-y-full" : "translate-y-full"),
              )}
            >
              {/* Moves against the slide, which gives it depth. */}
              <div
                className={cn(
                  "absolute inset-0 transition-[translate]",
                  slide,
                  !active && (passed ? "translate-y-1/2" : "-translate-y-1/2"),
                )}
              >
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="100vw"
                  loading={Math.abs(i - index) <= 1 ? "eager" : "lazy"}
                  className="object-cover"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-stage-deep via-stage-deep/70 to-stage-deep/50"
              />
              <div
                className={cn(
                  "relative mx-auto flex h-full w-full max-w-7xl flex-col justify-end px-4 pb-32 transition-[translate] sm:px-8 sm:pb-36 [@media(max-height:500px)]:pb-24",
                  slide,
                  active
                    ? "delay-150"
                    : passed
                      ? "-translate-y-32"
                      : "translate-y-32",
                )}
              >
                <h3 className="text-5xl font-extrabold uppercase sm:text-8xl lg:text-9xl [@media(max-height:500px)]:text-4xl">
                  {item.name}
                </h3>
                <dl className="mt-6 grid max-w-3xl grid-cols-3 gap-4 border-t border-stage-foreground/25 pt-5 [@media(max-height:500px)]:mt-3 [@media(max-height:500px)]:pt-3">
                  {[
                    ["Courts", item.courts],
                    ["Slot", item.slot],
                    ["Price", prices[item.id] ?? item.price],
                  ].map(([label, value]) => (
                    <div key={String(label)}>
                      <dt className="text-xs tracking-widest text-stage-muted-foreground uppercase">
                        {label}
                      </dt>
                      <dd className="mt-1 font-semibold sm:text-lg">{value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-8 flex flex-wrap items-center gap-4 [@media(max-height:500px)]:mt-3">
                  {item.bookable ? (
                    <BookButton sport={item.id} />
                  ) : (
                    <InfoCallButton about={item.name.toLowerCase()} />
                  )}
                  <Link
                    href={`/sports/${item.id}`}
                    className="inline-flex h-11 items-center rounded-full border border-stage-foreground/40 px-6 text-sm font-semibold hover:bg-stage-foreground/10"
                  >
                    {item.name} facilities
                  </Link>
                  {item.note && (
                    <p className="text-sm text-stage-muted-foreground">
                      {item.note}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        <div className="absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-7xl items-center gap-3 px-4 pb-8 sm:px-8 sm:pb-12 [@media(max-height:500px)]:pb-4">
          <button
            type="button"
            className={arrow}
            aria-label="Previous sport"
            onClick={() => select(index - 1)}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
          </button>
          <div
            role="tablist"
            aria-label="Sports"
            onKeyDown={onKeyDown}
            className="relative flex flex-1 [scrollbar-width:none] overflow-x-auto"
          >
            {sportFacts.map((item, i) => (
              <button
                key={item.id}
                ref={(node) => {
                  tabs.current[i] = node;
                }}
                id={`tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-controls={`panel-${item.id}`}
                tabIndex={i === index ? 0 : -1}
                onClick={() => select(i)}
                className={cn(
                  "min-w-28 flex-1 border-t-2 px-1 pt-3 pb-2 text-left text-xs font-semibold tracking-widest uppercase -outline-offset-2 transition-colors",
                  i === index
                    ? "border-electric-bright text-stage-foreground"
                    : "border-stage-foreground/25 text-stage-muted-foreground hover:text-stage-foreground",
                )}
              >
                {item.name}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={arrow}
            aria-label="Next sport"
            onClick={() => select(index + 1)}
          >
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
