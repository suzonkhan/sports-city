import Image from "next/image";

import { BlurText } from "@/components/motion/blur-text";
import { CountUp } from "@/components/motion/count-up";
import { venueNumbers } from "@/data/venue";
import { cn } from "@/lib/utils";

const tiles = [
  "bg-stage text-stage-foreground",
  "bg-card text-card-foreground",
  "bg-card text-card-foreground",
  "bg-stage-deep text-stage-foreground",
];

export function VenueNumbers() {
  return (
    <section id="venue" className="relative bg-background py-20 sm:py-28">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-8 lg:grid-cols-2">
        <div className="reveal-up">
          <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            The venue
          </p>
          <BlurText
            text="Room for the whole squad"
            className="text-4xl font-extrabold uppercase sm:text-5xl"
          />
          <p className="mt-5 max-w-prose text-muted-foreground">
            ABG Sports City is in Block-N of Bashundhara Residential Area.
            Football is played under floodlights, and there are indoor courts
            for padel, badminton and basketball.
          </p>
          <dl className="mt-10 grid grid-cols-2 gap-3">
            {venueNumbers.map((item, i) => (
              <div
                key={item.label}
                className={cn(
                  "flex flex-col-reverse justify-end gap-2 p-5",
                  tiles[i],
                )}
              >
                <dt className="text-xs font-semibold tracking-widest uppercase">
                  {item.label}
                </dt>
                <dd className="font-heading text-5xl font-extrabold tabular-nums">
                  <CountUp value={item.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="reveal-wipe relative aspect-video overflow-hidden rounded-lg lg:aspect-4/5">
          <Image
            src="/media/venue-aerial.jpg"
            alt="Aerial daytime view of ABG Sports City grounds, pitches and indoor hall"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-center"
          />
        </div>
      </div>
    </section>
  );
}
