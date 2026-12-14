"use client";

import { ChevronDown, Minus, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { RollingNumber } from "@/components/motion/rolling-number";
import { Button } from "@/components/ui/button";
import type { Rates } from "@/data/rates";
import type { Swimmers } from "@/data/booking-store";
import { bookableSports, type BookableSportId } from "@/data/units";
import { holdSlots } from "@/features/booking/actions";
import { pickHref, togglePick } from "@/features/booking/basket";
import {
  availableAddOns,
  chosenAddOns,
  defaultSwimmers,
  discountOn,
  formatDay,
  formatSlot,
  formatTime,
  MAX_FAMILIES,
  MAX_RACKETS,
  MAX_SWIMMERS,
  slotMinutes,
  swimmerPrice,
} from "@/features/booking/rules";
import { PromoField, type Promo } from "@/features/booking/promo-field";
import type { BasketItem, UnitOffer } from "@/features/booking/service";
import { formatBdt } from "@/lib/format";
import { cn } from "@/lib/utils";

const primary =
  "rounded-full bg-electric text-electric-foreground hover:bg-electric-hover";

/** Court rows with their slots, and the order beside them. */
export function SlotPicker({
  sport,
  date,
  offers,
  moving,
  racketRate,
  rates,
  basket,
  base,
  query,
}: {
  sport: BookableSportId;
  date: string;
  offers: UnitOffer[];
  /** The slots chosen so far, kept in the page address. */
  basket: BasketItem[];
  base: string;
  /** The page's own parameters, for building the next address. */
  query: Record<string, string>;
  racketRate: number;
  rates: Pick<Rates, "swimming" | "swimmingKid" | "swimmingFamily">;
  moving?: {
    reference: string;
    paid: number;
    rackets: number;
    swimmers?: Swimmers;
    addOns: string[];
    promo?: Promo;
  };
}) {
  const [rackets, setRackets] = useState(moving?.rackets ?? 0);
  const [swimmers, setSwimmers] = useState(moving?.swimmers ?? defaultSwimmers);
  const [gear, setGear] = useState(moving?.addOns ?? []);
  const [promo, setPromo] = useState(moving?.promo);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const router = useRouter();
  const [moving_, startNav] = useTransition();
  const days = basket.length;
  const first = basket[0];
  const isStadium = (id: string) =>
    [...offers, ...basket].some(
      (item) =>
        ("id" in item ? item.id : item.unitId) === id && item.area === "field",
    );
  const toggle = (unitId: string, start: number, on = date) => {
    const result = togglePick(
      basket.map(({ unitId, date, start }) => ({ unitId, date, start })),
      { unitId, date: on, start },
      { single: Boolean(moving), isStadium },
    );
    setError(result.note);
    startNav(() =>
      router.replace(pickHref(base, query, result.picks), { scroll: false }),
    );
  };
  // Gear depends on the area, so a mixed list offers none until one is chosen.
  const area =
    first?.area ??
    (offers.every((offer) => offer.area === offers[0]?.area)
      ? offers[0]?.area
      : undefined);
  const duration =
    first?.minutes ?? offers[0]?.slotMinutes ?? slotMinutes(sport);
  const sportAddOns = availableAddOns(sport, area);
  const swimming = sport === "swimming";
  const swimmerTotal = swimmerPrice(swimmers, rates);
  const swimmerCount = swimmers.kids + swimmers.adults + swimmers.families;
  const extra = sport === "padel" ? rackets * racketRate : 0;
  const chosenGear = chosenAddOns(sport, gear, area);
  const gearPrice = chosenGear.reduce((sum, item) => sum + item.price, 0);
  // Every day carries the same extras, so each day is priced on its own.
  const courtOf = (item: BasketItem) => (swimming ? swimmerTotal : item.price);
  const court = basket.reduce((sum, item) => sum + courtOf(item), 0);
  const discount = basket.reduce(
    (sum, item) => sum + discountOn(courtOf(item), promo?.percent ?? 0),
    0,
  );
  const total = court + (extra + gearPrice) * days - discount;
  const anyTaken = basket.some((item) => item.taken);
  const sportName = bookableSports.find((item) => item.id === sport)!.name;
  const due = moving ? Math.max(0, total - moving.paid) : total;

  const proceed = () =>
    startTransition(async () => {
      setError(undefined);
      const result = await holdSlots({
        items: basket.map(({ unitId, date, start }) => ({
          unitId,
          date,
          start,
        })),
        rackets,
        ...(swimming && { swimmers }),
        addOns: gear,
        promo: promo?.code,
        rescheduleOf: moving?.reference,
      });
      if (result) setError(result.error);
    });

  const continueButton = (
    <Button
      size="lg"
      className={cn(primary, "w-full")}
      disabled={
        days === 0 ||
        anyTaken ||
        pending ||
        moving_ ||
        (swimming && swimmerCount < 1)
      }
      onClick={proceed}
    >
      {pending
        ? "Holding your slots…"
        : moving
          ? "Continue"
          : "Continue to payment"}
    </Button>
  );

  return (
    <div className="grid items-start gap-6 max-lg:pb-20 lg:grid-cols-[1fr_22rem]">
      <ul className="min-w-0 space-y-3">
        {offers.map((offer, index) => {
          const open = offer.slots.filter((item) => !item.taken).length;
          return (
            <li key={offer.id} className="rounded-xl border bg-card">
              <details className="group" open={index < 4}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4">
                  <h2 className="text-base font-bold">{offer.name}</h2>
                  <span className="flex items-center gap-2 text-sm text-muted-foreground">
                    {open} open
                    <ChevronDown
                      aria-hidden="true"
                      className="size-4 transition-transform group-open:rotate-180"
                    />
                  </span>
                </summary>
                <ul className="grid grid-cols-2 gap-2 px-4 pb-4 sm:grid-cols-4 xl:grid-cols-5">
                  {offer.slots.map((item) => {
                    const chosen = basket.some(
                      (pick) =>
                        pick.unitId === offer.id &&
                        pick.date === date &&
                        pick.start === item.start,
                    );
                    return (
                      <li key={item.start}>
                        <button
                          type="button"
                          disabled={item.taken}
                          aria-pressed={chosen}
                          onClick={() => toggle(offer.id, item.start)}
                          className={cn(
                            "w-full rounded-lg border px-2 py-2 text-center",
                            item.taken && "border-dashed text-muted-foreground",
                            item.taken && !item.current && "line-through",
                            !item.taken && !chosen && "hover:border-electric",
                            chosen &&
                              "border-electric bg-electric text-electric-foreground",
                          )}
                        >
                          <span className="sr-only">{offer.name}, </span>
                          <span className="block text-sm font-semibold">
                            {item.label ??
                              (offer.slotMinutes >= 900
                                ? "Full day"
                                : formatTime(item.start))}
                          </span>
                          <span className="block text-xs">
                            {item.current
                              ? "Your time"
                              : item.taken
                                ? "Taken"
                                : swimming
                                  ? "Open"
                                  : formatBdt(item.price)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>

      <aside
        aria-label="Your booking"
        className="overflow-hidden rounded-xl border bg-card"
      >
        <div className="on-stage bg-stage-deep p-5 text-stage-foreground">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-xs font-bold tracking-widest text-stage-muted-foreground uppercase">
              Your booking
            </h2>
            <span className="rounded-md bg-stage px-2 py-1 text-xs font-bold whitespace-nowrap text-stage-foreground">
              {days > 1
                ? `${days} slots`
                : area === "field"
                  ? "Session"
                  : duration >= 900
                    ? "Full day"
                    : `${duration} min`}
            </span>
          </div>
          <p className="mt-1 font-heading text-lg font-bold">
            {first
              ? days > 1
                ? "Your slots"
                : first.unitName
              : "Choose a time"}
          </p>
          <p className="text-sm text-stage-muted-foreground">
            {sportName}
            {moving ? `, ${formatDay(date)}` : ""}
          </p>
        </div>

        <div className="space-y-4 p-5">
          {days > 0 && (
            <ul aria-label="Chosen slots" className="space-y-2">
              {basket.map((item) => (
                <li
                  key={`${item.date}-${item.start}`}
                  className="flex items-center justify-between gap-2 rounded-lg border bg-muted py-1 pr-1 pl-3"
                >
                  <p className="min-w-0 text-sm">
                    <span className="block font-semibold">
                      {formatDay(item.date)}
                      {item.taken && " (taken)"}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {item.unitName},{" "}
                      {formatSlot(sport, item.start, item.minutes)}
                    </span>
                  </p>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${formatDay(item.date)}`}
                    onClick={() => toggle(item.unitId, item.start, item.date)}
                  >
                    <X aria-hidden="true" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {!moving && days > 0 && (
            <p className="text-xs text-muted-foreground">
              Pick more slots, here or on another day in the calendar. Up to{" "}
              {area === "field" ? 6 : 12} slots.
            </p>
          )}

          {swimming && days > 0 && !moving && (
            <fieldset className="space-y-2">
              <legend className="mb-2 text-xs font-bold tracking-widest text-muted-foreground uppercase">
                Who is swimming?
              </legend>
              {(
                [
                  ["kids", "Kids", "per kid", rates.swimmingKid, MAX_SWIMMERS],
                  [
                    "adults",
                    "Adults",
                    "per adult",
                    rates.swimming,
                    MAX_SWIMMERS,
                  ],
                  [
                    "families",
                    "Family pass",
                    "2 adults, 2 kids",
                    rates.swimmingFamily,
                    MAX_FAMILIES,
                  ],
                ] as const
              ).map(([key, label, note, price, max]) => (
                <div
                  key={key}
                  role="group"
                  aria-label={label}
                  className="flex items-center justify-between gap-3 rounded-lg border py-1 pr-1 pl-3"
                >
                  <p className="text-sm">
                    <span className="font-semibold">{label}</span>
                    <span className="block text-xs text-muted-foreground">
                      {formatBdt(price)} {note}
                    </span>
                  </p>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`One ${label.toLowerCase()} fewer`}
                      disabled={swimmers[key] === 0}
                      onClick={() =>
                        setSwimmers({ ...swimmers, [key]: swimmers[key] - 1 })
                      }
                    >
                      <Minus aria-hidden="true" />
                    </Button>
                    <output className="flex w-6 justify-center font-bold">
                      <RollingNumber value={String(swimmers[key])} />
                    </output>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`One ${label.toLowerCase()} more`}
                      disabled={swimmers[key] === max}
                      onClick={() =>
                        setSwimmers({ ...swimmers, [key]: swimmers[key] + 1 })
                      }
                    >
                      <Plus aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
              {swimmerCount < 1 && (
                <p role="alert" className="text-xs text-destructive">
                  Choose at least one swimmer.
                </p>
              )}
            </fieldset>
          )}

          {!moving && (sport === "padel" || sportAddOns.length > 0) && (
            <>
              <fieldset className="space-y-2">
                <legend className="mb-2 text-xs font-bold tracking-widest text-muted-foreground uppercase">
                  Optional gear add-ons
                </legend>
                {sport === "padel" && (
                  <div
                    role="group"
                    aria-label="Racket rental"
                    className="flex items-center justify-between gap-3 rounded-lg border py-1 pr-1 pl-3"
                  >
                    <p className="text-sm">
                      Rackets, {formatBdt(racketRate)} each
                    </p>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label="One racket fewer"
                        disabled={rackets === 0}
                        onClick={() => setRackets(rackets - 1)}
                      >
                        <Minus aria-hidden="true" />
                      </Button>
                      <output className="flex w-6 justify-center font-bold">
                        <RollingNumber value={String(rackets)} />
                      </output>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label="One racket more"
                        disabled={rackets === MAX_RACKETS}
                        onClick={() => setRackets(rackets + 1)}
                      >
                        <Plus aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                )}
                {sportAddOns.map((item) => (
                  <label
                    key={item.id}
                    className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 text-sm hover:border-stage"
                  >
                    <input
                      type="checkbox"
                      checked={gear.includes(item.id)}
                      onChange={(event) =>
                        setGear(
                          event.target.checked
                            ? [...gear, item.id]
                            : gear.filter((id) => id !== item.id),
                        )
                      }
                      className="size-4 shrink-0 accent-stage"
                    />
                    <span className="flex-1">{item.name}</span>
                    <span className="font-bold whitespace-nowrap tabular-nums">
                      +{formatBdt(item.price)}
                    </span>
                  </label>
                ))}
              </fieldset>
              <PromoField applied={promo} onApply={setPromo} />
            </>
          )}
          {!moving &&
            sport !== "padel" &&
            sportAddOns.length === 0 &&
            area !== "field" && (
              <PromoField applied={promo} onApply={setPromo} />
            )}

          <div aria-live="polite">
            {days > 0 ? (
              <dl className="space-y-2 border-t pt-3 text-sm">
                {swimming ? (
                  (
                    [
                      ["Kids", swimmers.kids, rates.swimmingKid],
                      ["Adults", swimmers.adults, rates.swimming],
                      ["Family pass", swimmers.families, rates.swimmingFamily],
                    ] as const
                  )
                    .filter(([, qty]) => qty > 0)
                    .map(([label, qty, price]) => (
                      <div key={label} className="flex justify-between">
                        <dt className="text-muted-foreground">
                          {label} × {qty}
                          {days > 1 && ` × ${days} slots`}
                        </dt>
                        <dd className="tabular-nums">
                          {formatBdt(qty * price * days)}
                        </dd>
                      </div>
                    ))
                ) : (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">
                      Court hire{days > 1 && ` × ${days} slots`}
                    </dt>
                    <dd className="tabular-nums">{formatBdt(court)}</dd>
                  </div>
                )}
                {extra > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">
                      Rackets × {rackets}
                      {days > 1 && ` × ${days} slots`}
                    </dt>
                    <dd className="tabular-nums">{formatBdt(extra * days)}</dd>
                  </div>
                )}
                {chosenGear.map((item) => (
                  <div key={item.id} className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">{item.name}</dt>
                    <dd className="tabular-nums">
                      {formatBdt(item.price * days)}
                    </dd>
                  </div>
                ))}
                {discount > 0 && (
                  <div className="flex justify-between text-status-paid">
                    <dt>Promo {promo!.code}</dt>
                    <dd className="tabular-nums">− {formatBdt(discount)}</dd>
                  </div>
                )}
                <div className="flex items-end justify-between border-t pt-3 font-bold">
                  <dt className="text-base">
                    {moving ? "New price" : "Total"}
                  </dt>
                  <dd className="font-heading text-2xl font-extrabold">
                    <RollingNumber value={formatBdt(total)} />
                  </dd>
                </div>
                {moving && (
                  <>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Already paid</dt>
                      <dd className="tabular-nums">{formatBdt(moving.paid)}</dd>
                    </div>
                    <div className="flex justify-between text-base font-bold">
                      <dt>To pay</dt>
                      <dd className="tabular-nums">{formatBdt(due)}</dd>
                    </div>
                  </>
                )}
              </dl>
            ) : (
              <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                {swimming
                  ? "Choose a time, then add who is swimming."
                  : "Choose a time to see the price."}
              </p>
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="max-lg:hidden">{continueButton}</div>
          <p className="text-xs text-muted-foreground">
            {moving
              ? "A booking can be moved once. A cheaper time is not refunded."
              : "Your slot is held for 10 minutes while you pay."}
          </p>
        </div>
      </aside>

      {days > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t bg-card px-4 py-3 lg:hidden">
          <p className="shrink-0 font-bold whitespace-nowrap tabular-nums">
            <RollingNumber value={formatBdt(due)} />
            <span className="block text-xs font-normal text-muted-foreground">
              {moving
                ? "to pay"
                : days > 1
                  ? `${days} slots`
                  : formatTime(first.start)}
            </span>
          </p>
          <div className="min-w-0 flex-1">{continueButton}</div>
        </div>
      )}
    </div>
  );
}
