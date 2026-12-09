import Image from "next/image";
import Link from "next/link";

import { BlurText } from "@/components/motion/blur-text";
import { programmes } from "@/data/venue";

export function Programmes() {
  return (
    <section
      id="lessons"
      className="relative scroll-mt-28 bg-background pb-24 sm:pb-32"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
        <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          Swimming and lessons
        </p>
        <BlurText
          text="Take a class or just swim"
          className="text-4xl font-extrabold uppercase sm:text-5xl"
        />
        <p className="mt-5 max-w-prose text-muted-foreground">
          These are arranged with us directly. Call for information or to join a
          class.
        </p>
        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {programmes.map((item) => (
            <li
              key={item.name}
              className="on-stage reveal-up group relative flex aspect-3/4 flex-col justify-end overflow-hidden rounded-lg bg-stage text-stage-foreground"
            >
              <Image
                src={item.image}
                alt={item.imageAlt}
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-stage-deep via-stage-deep/70 to-transparent"
              />
              <div className="relative flex flex-col items-start gap-3 p-6">
                <h3 className="text-2xl font-extrabold uppercase">
                  {item.name}
                </h3>
                <ul className="text-sm text-stage-muted-foreground">
                  {item.lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
                <Link
                  href={item.href}
                  aria-label={`${item.name}: details and prices`}
                  className="mt-2 inline-flex h-11 items-center rounded-full bg-stage-foreground px-6 text-sm font-semibold text-stage hover:bg-stage-foreground/85"
                >
                  Details and prices
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
