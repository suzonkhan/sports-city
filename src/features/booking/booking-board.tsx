import {
  Basketball,
  CircleDot,
  Feather,
  Football,
  Goal,
  TennisBall,
  Trophy,
  Waves,
} from "lucide-react";
import { io } from "next/cache";
import Link from "next/link";

import { SlidingLinks } from "@/components/motion/sliding-links";
import { PageHero } from "@/components/shared/page-hero";
import { bookingStore, type Booking } from "@/data/booking-store";
import { sportPages } from "@/data/sports";
import {
  bookableSports,
  units,
  type BookableSportId,
  type Unit,
} from "@/data/units";
import {
  bookableDates,
  formatDay,
  formatTime,
  isWeekend,
  PEAK_FROM,
} from "@/features/booking/rules";
import {
  availability,
  describeBasket,
  findUnit,
  promoPercent,
} from "@/features/booking/service";
import { parsePicks, PICK_PARAM, pickKey } from "@/features/booking/basket";
import { SlotPicker } from "@/features/booking/slot-picker";
import { readVisitorId } from "@/features/booking/visitor";
import { formatBdt } from "@/lib/format";
import { cn } from "@/lib/utils";

export type BoardQuery = Partial<
  Record<"sport" | "date" | "time" | "court" | "pick", string | string[]>
>;

const single = (value?: string | string[]) =>
  Array.isArray(value) ? value[0] : value;

const times = [
  { id: "all", label: "All day" },
  { id: "day", label: "Before 5 PM" },
  { id: "evening", label: "From 5 PM" },
] as const;

function count(sport: BookableSportId, noun: string) {
  return `${units.filter((unit) => unit.sport === sport).length} ${noun}`;
}

const sportCards: Record<
  BookableSportId,
  { icon: typeof Goal; detail: string }
> = {
  futsal: { icon: Goal, detail: count("futsal", "fields") },
  football: { icon: Football, detail: count("football", "fields") },
  padel: { icon: TennisBall, detail: count("padel", "courts") },
  badminton: { icon: Feather, detail: count("badminton", "courts") },
  // Three ways to book one floor, so a count would mislead.
  basketball: { icon: Basketball, detail: "Full or half" },
  squash: { icon: CircleDot, detail: count("squash", "courts") },
  swimming: { icon: Waves, detail: count("swimming", "pool") },
  cricket: { icon: Trophy, detail: "20 nets and the stadium" },
};

const cricketAreas: { id: NonNullable<Unit["area"]>; label: string }[] = [
  { id: "indoor", label: "Indoor" },
  { id: "outdoor", label: "Outdoor" },
  { id: "concrete", label: "Concrete" },
  { id: "field", label: "Stadium" },
];

const segmented = {
  className: "gap-1 rounded-lg bg-muted",
  itemClassName:
    "rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground data-on:font-bold data-on:text-foreground dark:data-on:text-stage-foreground",
  pillClassName: "rounded-md bg-card shadow-sm dark:bg-stage",
};

/** Sport, day and time live in the address, so a view can be shared. */
export async function BookingBoard({
  query,
  moving,
}: {
  query: BoardQuery;
  /** Set when choosing a new time for a booking already paid. */
  moving?: Booking;
}) {
  const visitorId = await readVisitorId();
  // The time must be read on each request, never while prerendering.
  await io();
  const now = new Date();

  const held = moving && findUnit(moving.unitId)!;
  const sport =
    bookableSports.find(
      (item) => item.id === (held ? held.sport : query.sport),
    ) ?? bookableSports[0];
  const base = moving ? `/book/reschedule/${moving.reference}` : "/book";
  const dates = bookableDates(now);
  const date =
    dates.find((item) => item === query.date) ??
    dates.find((item) => item === moving?.date) ??
    dates[0];
  const time = times.find((item) => item.id === query.time)?.id ?? "all";
  // No court choice means every court of the sport.
  const wanted = single(query.court) ?? held?.area;
  const court: Unit["area"] | undefined =
    sport.id === "padel"
      ? (["indoor", "outdoor"] as const).find((a) => a === wanted)
      : sport.id === "cricket"
        ? cricketAreas.find((a) => a.id === wanted)?.id
        : undefined;

  // The days chosen so far ride along in the address, whichever day is shown.
  const basket = describeBasket(
    bookingStore,
    parsePicks(query.pick).filter(
      (pick) => findUnit(pick.unitId)?.sport === sport.id,
    ),
    visitorId,
    now,
    moving?.reference,
  );
  const href = (change: Record<string, string>) => {
    const next = { sport: sport.id, date, time, ...change };
    const params = new URLSearchParams(next);
    for (const item of basket) params.append(PICK_PARAM, pickKey(item));
    return `${base}?${params}`;
  };

  const offers = availability(
    bookingStore,
    { sport: sport.id, date, area: court, moving },
    visitorId,
    now,
  ).map((offer) => ({
    ...offer,
    slots: offer.slots.filter(
      (slot) =>
        offer.slotMinutes >= 900 ||
        offer.area === "field" ||
        time === "all" ||
        (time === "evening") === slot.start >= PEAK_FROM,
    ),
  }));

  const open = offers.flatMap((offer) =>
    offer.slots.filter((slot) => !slot.taken),
  );
  const left = offers.some((offer) => offer.slots.length > 0);
  const page = sportPages.find((item) => item.slug === sport.id)!;

  return (
    <>
      <PageHero
        compact
        overlap={!moving}
        eyebrow="Online booking, demo"
        title={
          moving ? "Move your booking" : `Book ${sport.name.toLowerCase()}`
        }
        summary={
          moving
            ? `Now ${held!.name}, ${formatDay(moving.date)} at ${formatTime(moving.start)}. Choose a new ${sport.name.toLowerCase()} time.`
            : open.length > 0
              ? sport.id === "swimming"
                ? `${open.length} open slots on ${formatDay(date)}. Choose a time, then add who is swimming.`
                : `${open.length} open slots on ${formatDay(date)}, from ${formatBdt(
                    Math.min(...open.map((slot) => slot.price)),
                  )}.`
              : `No open slots on ${formatDay(date)} for this choice.`
        }
        image={page.image}
      />
      <div
        className={cn(
          "mx-auto w-full max-w-7xl space-y-4 px-4 pb-8 sm:px-8",
          moving && "pt-8",
        )}
      >
        {!moving && (
          <div className="relative z-10 -mt-10">
            <SlidingLinks
              label="Sport"
              className="gap-2 py-2"
              itemClassName="min-w-[8.25rem] shrink-0 xl:flex-1 justify-start gap-2.5 rounded-xl border bg-card p-2.5 text-left shadow-sm hover:border-stage data-on:border-transparent"
              pillClassName="z-20 rounded-xl border-2 border-stage"
              items={bookableSports.map((item) => {
                const { icon: Icon, detail } = sportCards[item.id];
                return {
                  href: `/book?${new URLSearchParams({ sport: item.id, date })}`,
                  current: item.id === sport.id,
                  label: (
                    <>
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted transition-colors group-data-on:bg-stage group-data-on:text-stage-foreground">
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                      <span className="whitespace-nowrap">
                        <span className="block font-heading text-sm font-bold">
                          {item.name}
                        </span>
                        <span className="block text-[11px] text-muted-foreground">
                          {detail}
                        </span>
                      </span>
                    </>
                  ),
                };
              })}
            />
          </div>
        )}

        <section
          aria-label="Date and time"
          className="rounded-xl border bg-card p-3"
        >
          <SlidingLinks
            label="Day"
            scrollLabels={["Earlier days", "Later days"]}
            header={
              <>
                <p className="mr-auto flex items-center gap-3 px-1">
                  <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                    Select date
                  </span>
                  <span className="rounded-md bg-muted px-2.5 py-1 text-sm font-bold">
                    {formatDay(date)}
                  </span>
                </p>
                {sport.id === "padel" && (
                  <SlidingLinks
                    {...segmented}
                    label="Court type"
                    items={[
                      { id: "all", label: "All" },
                      { id: "indoor", label: "Indoor" },
                      { id: "outdoor", label: "Outdoor" },
                    ].map((item) => ({
                      href: href({ court: item.id }),
                      label: item.label,
                      current: item.id === (court ?? "all"),
                    }))}
                  />
                )}
                {sport.id === "cricket" && (
                  <SlidingLinks
                    {...segmented}
                    label="Cricket area"
                    items={[{ id: "all", label: "All" }, ...cricketAreas].map(
                      (item) => ({
                        href: href({ court: item.id }),
                        label: item.label,
                        current: item.id === (court ?? "all"),
                      }),
                    )}
                  />
                )}
                {court !== "field" && (
                  <SlidingLinks
                    {...segmented}
                    label="Time of day"
                    items={times.map((item) => ({
                      href: href({ time: item.id, ...(court && { court }) }),
                      label: item.label,
                      current: item.id === time,
                    }))}
                  />
                )}
              </>
            }
            itemClassName="min-w-16 flex-col rounded-lg border py-1.5 leading-tight hover:border-stage data-on:border-transparent data-on:text-stage-foreground"
            pillClassName="rounded-lg bg-stage"
            items={dates.map((item, index) => {
              const [weekday, day, month] = formatDay(item)
                .replace(",", "")
                .split(" ");
              const weekend = isWeekend(item, bookingStore.venue.holidays);
              return {
                href: href({ date: item, ...(court && { court }) }),
                current: item === date,
                label: (
                  <>
                    <span
                      className={cn(
                        "text-[0.6875rem] font-bold uppercase group-data-on:text-stage-muted-foreground",
                        weekend
                          ? "text-status-pending"
                          : "text-muted-foreground",
                      )}
                    >
                      {index === 0 ? "Today" : weekday}
                    </span>
                    <span className="font-heading text-lg font-extrabold">
                      {day}
                    </span>
                    <span className="text-[0.6875rem]">{month}</span>
                    {basket.some((pick) => pick.date === item) && (
                      <>
                        <span
                          aria-hidden="true"
                          className="mt-0.5 size-1.5 rounded-full bg-electric"
                        />
                        <span className="sr-only">, chosen</span>
                      </>
                    )}
                    {weekend && <span className="sr-only">, weekend</span>}
                  </>
                ),
              };
            })}
          />
        </section>

        {left ? (
          <SlotPicker
            key={`${base}-${sport.id}`}
            moving={
              moving && {
                reference: moving.reference,
                paid: moving.total,
                rackets: moving.rackets,
                swimmers: moving.swimmers,
                addOns: moving.addOns,
                promo: moving.promo
                  ? {
                      code: moving.promo,
                      percent: promoPercent(moving.promo),
                    }
                  : undefined,
              }
            }
            sport={sport.id}
            date={date}
            offers={offers}
            basket={basket}
            base={base}
            query={{ sport: sport.id, date, time, ...(court && { court }) }}
            racketRate={bookingStore.venue.rates.racket}
            rates={bookingStore.venue.rates}
          />
        ) : (
          <p className="rounded-xl border bg-card p-6">
            No times are left to book on this day.{" "}
            <Link
              href={href({ date: dates[1] })}
              className="underline underline-offset-4"
            >
              See {formatDay(dates[1])}
            </Link>
          </p>
        )}
      </div>
    </>
  );
}
