"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";

import type { Feature } from "@/data/padel-content";

const ease = [0.22, 1, 0.36, 1] as const;

/** One feature: a numbered marker, a line that draws in, then the words. */
function FeatureItem({
  feature,
  number,
  align,
  index,
  still,
}: {
  feature: Feature;
  number: number;
  align: "left" | "right";
  index: number;
  still: boolean | null;
}) {
  const right = align === "right";
  return (
    <motion.li
      initial={still ? false : { opacity: 0, x: right ? -48 : 48 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: false, amount: 0.4 }}
      transition={{ duration: 0.7, ease, delay: index * 0.12 }}
      whileHover={still ? undefined : { y: -4 }}
      className={`pb-2 ${right ? "lg:text-right" : ""}`}
    >
      <span className="font-heading text-sm font-bold tracking-widest text-stage tabular-nums dark:text-stage-muted-foreground">
        {String(number).padStart(2, "0")}
      </span>
      <h3 className="mt-1 text-xl font-extrabold uppercase">{feature.title}</h3>
      <p className="mt-2 text-muted-foreground">{feature.text}</p>
    </motion.li>
  );
}

/**
 * Six reasons to play, three either side of the player. The player floats gently. Reduced motion shows it all still.
 */
export function WhyPlayHere({
  left,
  right,
  image,
  imageAlt,
}: {
  left: Feature[];
  right: Feature[];
  image: string;
  imageAlt: string;
}) {
  const still = useReducedMotion();

  return (
    <div className="grid items-center gap-10 overflow-x-clip lg:grid-cols-[1fr_minmax(0,24rem)_1fr] lg:gap-14">
      <ul className="space-y-8">
        {left.map((feature, i) => (
          <FeatureItem
            key={feature.title}
            feature={feature}
            number={i + 1}
            align="right"
            index={i}
            still={still}
          />
        ))}
      </ul>

      <motion.div
        initial={still ? false : { opacity: 0, scale: 0.88 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.9, ease }}
        className="relative order-first mx-auto aspect-square w-full max-w-sm lg:order-none"
      >
        {/* The player bobs gently. */}
        <motion.div
          animate={still ? undefined : { y: [0, -12, 0], rotate: [-1, 1, -1] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <Image
            src={image}
            alt={imageAlt}
            fill
            sizes="(min-width: 1024px) 24rem, 100vw"
            className="object-contain object-center"
          />
        </motion.div>
      </motion.div>

      <ul className="space-y-8">
        {right.map((feature, i) => (
          <FeatureItem
            key={feature.title}
            feature={feature}
            number={i + 4}
            align="left"
            index={i}
            still={still}
          />
        ))}
      </ul>
    </div>
  );
}
