"use client";

/**
 * Adapted from PillTabs, https://motion-brew.com/components/pill-tabs
 *
 * MIT License, Copyright (c) 2026 Md Eftakher. Free for personal and
 * commercial use: copy it, change it, ship it.
 *
 * Changes: links instead of tabs, any shape of highlight, design tokens, no
 * blur or thinning, and optional arrows for a row that scrolls.
 */

import { ChevronLeft, ChevronRight } from "lucide-react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useReducedMotion } from "motion/react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

export type SlidingLink = {
  href: string;
  label: React.ReactNode;
  current: boolean;
};

const lead = {
  type: "spring",
  stiffness: 640,
  damping: 43,
  mass: 0.8,
} as const;
const trail = {
  type: "spring",
  stiffness: 460,
  damping: 35,
  mass: 0.8,
  delay: 0.06,
} as const;

const arrow =
  "grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border bg-card hover:border-electric";

/**
 * A row of links whose highlight stretches across to the one chosen. Children
 * of a link can follow the highlight with `group-data-on:`.
 */
export function SlidingLinks({
  label,
  items,
  className,
  itemClassName,
  pillClassName,
  scrollLabels,
  header,
}: {
  label: string;
  items: SlidingLink[];
  className?: string;
  itemClassName?: string;
  /** The highlight. It is also painted on the link until it can be measured. */
  pillClassName: string;
  /** Adds arrows that scroll the row, named by these. */
  scrollLabels?: [string, string];
  /** Shown above the row, with the arrows at its end. */
  header?: React.ReactNode;
}) {
  const still = useReducedMotion();
  const current = items.find((item) => item.current)?.href;
  // The highlight leaves as soon as a link is pressed, before the page arrives.
  const [pressed, setPressed] = useState({ current, shown: current });
  if (pressed.current !== current) setPressed({ current, shown: current });
  const shown = pressed.current === current ? pressed.shown : current;
  const index = items.findIndex((item) => item.href === shown);

  const list = useRef<HTMLUListElement>(null);
  const placed = useRef(false);
  const followed = useRef(-1);
  const [measured, setMeasured] = useState(false);
  const left = useMotionValue(0);
  const right = useMotionValue(0);
  const top = useMotionValue(0);
  const height = useMotionValue(0);
  const width = useTransform(() => right.get() - left.get());

  const move = useCallback(
    (instant: boolean) => {
      const node = list.current;
      const item = node?.children[index] as HTMLElement | undefined;
      if (!node || !item) return;
      const start = item.offsetLeft;
      const end = start + item.offsetWidth;
      top.set(item.offsetTop);
      height.set(item.offsetHeight);
      setMeasured(true);

      // Keep a newly chosen item inside a row that scrolls, without moving the
      // page. Never pull back a row the visitor has already scrolled.
      const chosen = followed.current !== index;
      const untouched = followed.current >= 0 || node.scrollLeft === 0;
      followed.current = index;
      const hidden =
        start < node.scrollLeft || end > node.scrollLeft + node.clientWidth;
      if (chosen && untouched && hidden) {
        node.scrollTo({
          left: start - (node.clientWidth - item.offsetWidth) / 2,
          behavior: instant || still ? "instant" : "smooth",
        });
      }

      if (instant || still) {
        left.jump(start);
        right.jump(end);
        return;
      }
      const forward = start > left.get();
      animate(left, start, forward ? trail : lead);
      animate(right, end, forward ? lead : trail);
    },
    [index, still, left, right, top, height],
  );

  useLayoutEffect(() => {
    move(!placed.current);
    placed.current = true;
  }, [move]);

  useEffect(() => {
    const node = list.current;
    if (!node) return;
    let size = node.clientWidth;
    const observer = new ResizeObserver(() => {
      if (node.clientWidth === size) return;
      size = node.clientWidth;
      move(true);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [move]);

  const scroll = (direction: 1 | -1) => {
    const node = list.current;
    node?.scrollBy({
      left: direction * node.clientWidth * 0.8,
      behavior: still ? "instant" : "smooth",
    });
  };

  return (
    <div className="min-w-0 space-y-2">
      {(header || scrollLabels) && (
        <div className="flex flex-wrap items-center justify-end gap-2 max-sm:justify-start">
          {header}
          {scrollLabels?.map((name, side) => {
            const Icon = side === 0 ? ChevronLeft : ChevronRight;
            return (
              <button
                key={name}
                type="button"
                aria-label={name}
                onClick={() => scroll(side === 0 ? -1 : 1)}
                className={cn(arrow, "max-sm:hidden")}
              >
                <Icon aria-hidden="true" className="size-4" />
              </button>
            );
          })}
        </div>
      )}
      <nav aria-label={label}>
        <ul
          ref={list}
          className={cn(
            "relative isolate flex min-w-0 [scrollbar-width:none] gap-2 overflow-x-auto p-1",
            className,
          )}
        >
          {items.map((item, position) => {
            const on = position === index;
            return (
              <li key={item.href} className="flex shrink-0 grow">
                <Link
                  href={item.href}
                  scroll={false}
                  aria-current={item.current ? "true" : undefined}
                  data-on={on ? "" : undefined}
                  onNavigate={() => setPressed({ current, shown: item.href })}
                  className={cn(
                    "group relative z-10 flex w-full items-center justify-center transition-colors",
                    itemClassName,
                    on && !measured && pillClassName,
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
          {measured && index >= 0 && (
            // After the links, so that their positions in the list stay true.
            <motion.li
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute top-0 left-0",
                pillClassName,
              )}
              style={{ x: left, y: top, width, height }}
            />
          )}
        </ul>
      </nav>
    </div>
  );
}
