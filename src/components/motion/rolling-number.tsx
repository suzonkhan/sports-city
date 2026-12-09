"use client";

/**
 * Adapted from RollingStepper,
 * https://motion-brew.com/components/rolling-stepper
 *
 * MIT License, Copyright (c) 2026 Md Eftakher. Free for personal and
 * commercial use: copy it, change it, ship it.
 *
 * Changes: only the odometer digits, used for any formatted amount. The
 * buttons around a quantity stay the design system's own.
 */

import { motion, useReducedMotion } from "motion/react";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/** Text whose digits roll to their new value. Read out as plain text. */
export function RollingNumber({ value }: { value: string }) {
  const still = useReducedMotion();
  const characters = [...value];

  return (
    <span className="tabular-nums">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex leading-none">
        {characters.map((character, index) => {
          // Keyed from the right, so a column survives the number growing.
          const key = characters.length - index;
          if (!/\d/.test(character)) {
            return (
              <span key={key} className="whitespace-pre">
                {character}
              </span>
            );
          }
          return (
            <span
              key={key}
              className="relative h-[1em] w-[1ch] overflow-hidden"
            >
              <motion.span
                className="absolute inset-x-0 top-0 flex flex-col"
                initial={false}
                animate={{ y: `${-Number(character) * 10}%` }}
                transition={
                  still
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 280, damping: 26, mass: 0.8 }
                }
              >
                {DIGITS.map((digit) => (
                  <span
                    key={digit}
                    className="flex h-[1em] items-center justify-center"
                  >
                    {digit}
                  </span>
                ))}
              </motion.span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
