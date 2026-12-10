import Image from "next/image";

import { BlurText } from "@/components/motion/blur-text";
import { cn } from "@/lib/utils";

/** The dark opening of every inner page; the clear header sits on it. */
export function PageHero({
  eyebrow,
  title,
  summary,
  image,
  imageAlt = "",
  compact = false,
  overlap = false,
  children,
}: {
  eyebrow: string;
  title: string;
  summary: string;
  image?: string;
  imageAlt?: string;
  /** A short opening for pages the visitor came to use. */
  compact?: boolean;
  /** Leaves room for content that rises over the bottom edge. */
  overlap?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "on-stage relative flex flex-col justify-end overflow-hidden bg-stage text-stage-foreground",
        !compact && "min-h-[70svh]",
      )}
    >
      {image && (
        <>
          <Image
            src={image}
            alt={imageAlt}
            fill
            preload
            sizes="100vw"
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-stage-deep via-stage-deep/70 to-stage-deep/50"
          />
        </>
      )}
      <div
        className={cn(
          "relative mx-auto w-full max-w-7xl px-4 sm:px-8",
          compact ? "pt-28 pb-8" : "pt-32 pb-14",
          overlap && "pb-16",
        )}
      >
        <p className="mb-4 flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase">
          <span
            aria-hidden="true"
            className="h-px w-10 bg-stage-foreground/50"
          />
          {eyebrow}
        </p>
        <BlurText
          as="h1"
          trigger="mount"
          text={title}
          className={cn(
            "text-4xl leading-none font-extrabold uppercase",
            compact ? "sm:text-5xl" : "sm:text-7xl",
          )}
        />
        <p className="mt-5 max-w-xl sm:text-lg">{summary}</p>
        {children && (
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
