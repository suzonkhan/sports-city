"use client";

/**
 * BlurText, from https://motion-brew.com/components/blur-text
 *
 * MIT License, Copyright (c) 2026 Md Eftakher. Free for personal and
 * commercial use: copy it, change it, ship it.
 *
 * Changed for this project: uses motion for headings only (aria-label is not
 * allowed on paragraphs), the shared cn(), and reduced motion changes only the
 * timing so the server and browser render the same markup.
 */

import { motion, useInView, useReducedMotion } from "motion/react";
import { Fragment, useRef } from "react";

import { cn } from "@/lib/utils";

/** Words rise out of a blur, one after another, when the heading is seen. */
export function BlurText({
  text,
  as: Tag = "h2",
  trigger = "inView",
  className,
}: {
  text: string;
  as?: "h1" | "h2";
  trigger?: "inView" | "mount";
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const still = useReducedMotion();

  return (
    <Tag ref={ref} aria-label={text} className={cn("text-balance", className)}>
      {text.split(" ").map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <motion.span
            aria-hidden="true"
            className="inline-block"
            initial={{ opacity: 0, y: "0.35em", filter: "blur(12px)" }}
            animate={
              trigger === "mount" || seen
                ? { opacity: 1, y: 0, filter: "blur(0px)" }
                : undefined
            }
            transition={
              still
                ? { duration: 0 }
                : { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * 0.08 }
            }
          >
            {word}
          </motion.span>
        </Fragment>
      ))}
    </Tag>
  );
}
