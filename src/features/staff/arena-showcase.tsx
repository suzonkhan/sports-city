"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { Logo } from "@/components/layout/logo";
import type { BookableSportId } from "@/data/units";

export type ArenaDiscipline = {
  id: BookableSportId;
  name: string;
};

const INTERVAL_MS = 2400;

function CourtBlueprint() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 900 900"
      fill="none"
      className="pointer-events-none absolute inset-0 h-full w-full text-stage-foreground/8"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect
        x="60"
        y="60"
        width="780"
        height="780"
        rx="24"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <line
        x1="60"
        y1="450"
        x2="840"
        y2="450"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="450"
        cy="450"
        r="110"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="450" cy="450" r="5" fill="currentColor" />
      <rect
        x="250"
        y="60"
        width="400"
        height="130"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="250"
        y="710"
        width="400"
        height="130"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="170"
        y="250"
        width="560"
        height="400"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="6 6"
      />
      <line
        x1="450"
        y1="250"
        x2="450"
        y2="650"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="6 6"
      />
    </svg>
  );
}

/**
 * Open, borderless stadium showcase for /admin/sign-in.
 */
export function ArenaShowcase({
  disciplines,
  totalUnits,
  bookingWindowDays,
  hoursLabel,
}: {
  disciplines: ArenaDiscipline[];
  totalUnits: number;
  bookingWindowDays: number;
  hoursLabel: string;
}) {
  const still = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (still || disciplines.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % disciplines.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [still, disciplines.length]);

  const current = disciplines[index % disciplines.length];

  return (
    <section
      aria-label="Venue sports overview"
      className="on-stage relative hidden overflow-hidden bg-stage-deep p-12 text-stage-foreground lg:flex lg:flex-col lg:justify-between"
    >
      <Image
        src="/media/venue-night.webp"
        alt=""
        fill
        sizes="55vw"
        className="pointer-events-none object-cover opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-stage-deep/70"
      />
      <CourtBlueprint />

      <header className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Logo variant="compact" onDark className="h-10 w-auto" />
          <span className="font-heading text-base font-semibold tracking-tight text-stage-foreground">
            ABG Sports City
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-stage-muted-foreground">
          <span
            aria-hidden="true"
            className="live-dot size-2 rounded-full bg-brand-accent"
          />
          <span className="tnum">{hoursLabel} · Dhaka</span>
        </div>
      </header>

      <div className="relative z-10 my-8 flex max-w-[680px] flex-col gap-10">
        <div>
          <p className="text-xs font-semibold tracking-widest text-brand-accent uppercase">
            Venue operations
          </p>
          <h2 className="mt-3 font-heading text-4xl leading-none font-semibold tracking-tight text-balance text-stage-foreground xl:text-5xl">
            Every court, pitch, and lane on one board.
          </h2>
          <p className="mt-4 text-base text-pretty text-stage-muted-foreground">
            Manage live schedules, walk in cash bookings, ball boy assignments,
            and peak pricing across all eight sports.
          </p>
        </div>

        {/* One-by-one linear slide-up sport name display */}
        {current && (
          <div aria-live="off">
            <div className="relative h-10 overflow-hidden">
              <AnimatePresence initial={false}>
                <motion.span
                  key={current.id}
                  initial={still ? false : { y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={still ? undefined : { y: "-100%", opacity: 0 }}
                  transition={
                    still ? { duration: 0 } : { duration: 0.45, ease: "linear" }
                  }
                  className="absolute inset-0 flex items-center font-heading text-3xl leading-none font-semibold tracking-tight text-brand-accent uppercase"
                >
                  {current.name}
                </motion.span>
              </AnimatePresence>
            </div>
            <p className="sr-only">
              Bookable sports: {disciplines.map((d) => d.name).join(", ")}.
            </p>
          </div>
        )}

        <dl className="grid max-w-md grid-cols-3 gap-8">
          {[
            [String(disciplines.length).padStart(2, "0"), "Bookable sports"],
            [String(totalUnits), "Courts and fields"],
            [`${bookingWindowDays}d`, "Booking window"],
          ].map(([value, label]) => (
            <div key={label}>
              <dt className="text-xs font-medium text-stage-muted-foreground">
                {label}
              </dt>
              <dd className="tnum mt-1 font-heading text-3xl leading-none font-semibold text-stage-foreground">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <footer className="relative z-10 text-xs text-stage-muted-foreground">
        Admin operations portal · Demo schedule data
      </footer>
    </section>
  );
}
