"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/** Counts to `value` the first time it is seen. The server renders the value. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.8 });
  const still = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || !seen || still) return;
    const controls = animate(0, value, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        node.textContent = String(Math.round(latest));
      },
    });
    return () => {
      controls.stop();
      node.textContent = String(value);
    };
  }, [seen, still, value]);

  return <span ref={ref}>{value}</span>;
}
