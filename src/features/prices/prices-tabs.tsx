"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";

import { sports } from "@/config/sports";
import type { BookableSportId } from "@/data/units";
import { sportIcons } from "@/features/booking/sport-icons";
import { cn } from "@/lib/utils";

export type PriceSportTab = {
  slug: BookableSportId;
  name: string;
  startingPrice: ReactNode;
  panel: ReactNode;
};

/**
 * Sport tabs for `/prices`: icon badge, sport name, live starting price,
 * WAI-ARIA tablist keyboard navigation, and instant panel switching.
 */
export function PricesTabs({
  tabs,
  initialSlug,
}: {
  tabs: PriceSportTab[];
  initialSlug: BookableSportId;
}) {
  const [activeSlug, setActiveSlug] = useState<BookableSportId>(initialSlug);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const reducedMotion = useReducedMotion();

  const select = (slug: BookableSportId, focusIndex?: number) => {
    setActiveSlug(slug);
    if (typeof window !== "undefined") {
      const next = new URLSearchParams(window.location.search);
      next.set("sport", slug);
      window.history.replaceState(null, "", `?${next.toString()}`);
    }
    if (focusIndex !== undefined) {
      tabRefs.current[focusIndex]?.focus({ preventScroll: true });
    }
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const count = tabs.length;
    const target = {
      ArrowRight: (index + 1) % count,
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    }[event.key];

    if (target === undefined) return;
    event.preventDefault();
    select(tabs[target].slug, target);
  };

  return (
    <div className="space-y-8">
      <div
        role="tablist"
        aria-label="Sport prices"
        className="grid grid-cols-2 gap-2 rounded-2xl border bg-card p-2 shadow-sm sm:grid-cols-4 xl:grid-cols-8"
      >
        {tabs.map((tab, index) => {
          const Icon = sportIcons[tab.slug];
          const selected = tab.slug === activeSlug;
          const badgeTone =
            sports.find((item) => item.id === tab.slug)?.badge ??
            "bg-muted text-foreground";

          return (
            <button
              key={tab.slug}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`price-tab-${tab.slug}`}
              aria-selected={selected}
              aria-controls={`price-panel-${tab.slug}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(tab.slug)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={cn(
                "relative flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors",
                selected
                  ? "on-stage border-transparent text-stage-foreground"
                  : "border-transparent bg-transparent text-card-foreground hover:border-border hover:bg-secondary/70",
              )}
            >
              {selected &&
                (reducedMotion ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl bg-stage shadow-sm"
                  />
                ) : (
                  <motion.span
                    layoutId="prices-sport-pill"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-xl bg-stage shadow-sm"
                  />
                ))}

              <span
                className={cn(
                  "relative z-10 grid size-9 shrink-0 place-items-center rounded-lg transition-colors",
                  selected ? "bg-stage-deep text-electric-bright" : badgeTone,
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
              </span>

              <span className="relative z-10 min-w-0">
                <span className="block truncate font-heading text-sm font-bold">
                  {tab.name}
                </span>
                <span
                  className={cn(
                    "block truncate text-[11px] font-medium tabular-nums",
                    selected
                      ? "text-stage-muted-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  From {tab.startingPrice}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {tabs.map((tab) => {
        const selected = tab.slug === activeSlug;
        return (
          <div
            key={tab.slug}
            role="tabpanel"
            id={`price-panel-${tab.slug}`}
            aria-labelledby={`price-tab-${tab.slug}`}
            hidden={!selected}
          >
            {tab.panel}
          </div>
        );
      })}
    </div>
  );
}
