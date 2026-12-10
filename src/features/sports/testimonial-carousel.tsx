"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

import type { Testimonial } from "@/data/padel-content";
import { cn } from "@/lib/utils";

/** One quote at a time, chosen with the dots or the arrow keys. No autoplay. */
export function TestimonialCarousel({ items }: { items: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  const still = useReducedMotion();
  const current = items[index];

  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
      <svg
        aria-hidden="true"
        viewBox="0 0 48 36"
        className="h-12 w-16 fill-stage dark:fill-stage-foreground"
      >
        <path d="M0 36V18C0 8 5 2 15 0l2 5c-5 1-8 4-8 9h8v22zm27 0V18c0-10 5-16 15-18l2 5c-5 1-8 4-8 9h8v22z" />
      </svg>
      <div className="mt-6 min-h-44 sm:min-h-36" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.figure
            key={index}
            initial={still ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={still ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
          >
            <blockquote className="font-heading text-xl font-semibold text-balance sm:text-2xl">
              “{current.quote}”
            </blockquote>
            <figcaption className="mt-5 text-sm font-semibold tracking-widest uppercase">
              {current.name}{" "}
              <span className="font-normal text-muted-foreground">
                {current.role}
              </span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      <div
        role="group"
        aria-label="Choose a review"
        className="mt-6 flex justify-center gap-1"
      >
        {items.map((item, i) => (
          <button
            key={item.name}
            type="button"
            aria-label={`Review ${i + 1} of ${items.length}`}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className="flex size-8 items-center justify-center rounded-full"
          >
            <span
              className={cn(
                "block h-2.5 rounded-full transition-[width,background-color] duration-250",
                i === index
                  ? "w-6 bg-stage dark:bg-stage-foreground"
                  : "w-2.5 bg-muted-foreground/50",
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
