"use client";

import { motion, useReducedMotion } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * A card that rises in when it scrolls into view and again every time it comes
 * back, then lifts on hover. Children built from `Rise`, `Pop` and `Bar` follow
 * it in a short cascade. With reduced motion everything is simply there.
 */
export function RevealCard({
  children,
  className,
  index = 0,
  glow = false,
}: {
  children: React.ReactNode;
  className?: string;
  /** Position in a row of cards, so they arrive one after another. */
  index?: number;
  /** A slow breathing ring, for the card to look at first. */
  glow?: boolean;
}) {
  const still = useReducedMotion();
  return (
    <motion.article
      initial={still ? false : "hidden"}
      whileInView="show"
      viewport={{ once: false, amount: 0.25 }}
      variants={{
        hidden: { opacity: 0, y: 56, scale: 0.96 },
        show: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: 0.7,
            ease,
            delay: index * 0.12,
            staggerChildren: 0.07,
            delayChildren: 0.2 + index * 0.12,
          },
        },
      }}
      whileHover={still ? undefined : { y: -8, transition: { duration: 0.3 } }}
      className={className}
    >
      {glow && !still && (
        <motion.span
          aria-hidden="true"
          animate={{ opacity: [0.25, 0.9, 0.25] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -inset-px rounded-2xl border-2 border-stage-foreground/40"
        />
      )}
      {children}
    </motion.article>
  );
}

/** A line of content that slides up (or in from the side) as its card arrives. */
export function Rise({
  as = "div",
  from = "below",
  className,
  children,
}: {
  as?: "div" | "li" | "p" | "h3";
  from?: "below" | "left";
  className?: string;
  children: React.ReactNode;
}) {
  const Tag = motion[as];
  return (
    <Tag
      variants={{
        hidden:
          from === "left" ? { opacity: 0, x: -20 } : { opacity: 0, y: 18 },
        show: { opacity: 1, x: 0, y: 0, transition: { duration: 0.5, ease } },
      }}
      className={className}
    >
      {children}
    </Tag>
  );
}

/** A small badge that springs in, for the ticks. */
export function Pop({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.span
      variants={{
        hidden: { scale: 0, rotate: -45 },
        show: {
          scale: 1,
          rotate: 0,
          transition: { type: "spring", stiffness: 420, damping: 16 },
        },
      }}
      className={className}
    >
      {children}
    </motion.span>
  );
}

/** A bar that draws from the left edge. */
export function Bar({ className }: { className?: string }) {
  return (
    <motion.span
      aria-hidden="true"
      variants={{
        hidden: { scaleX: 0 },
        show: { scaleX: 1, transition: { duration: 0.9, ease } },
      }}
      style={{ originX: 0 }}
      className={className}
    />
  );
}
