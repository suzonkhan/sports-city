import { sports } from "@/config/sports";
import type { Extras, Pricing, SlotRef } from "@/data/booking-store";
import { stadiumSlots } from "@/data/stadium";
import { bookableSports, type Unit } from "@/data/units";
import {
  FLOODLIT_FROM,
  formatDay,
  formatSlot,
  isWeekend,
  PEAK_FROM,
  swimmersOf,
  unitSlotMinutes,
} from "@/features/booking/rules";
import { quote } from "@/features/booking/service";
import { sportIcons } from "@/features/booking/sport-icons";
import { formatBdt } from "@/lib/format";
import { cn } from "@/lib/utils";

type Item = SlotRef & Extras;

const hours = (minutes: number) =>
  minutes % 60 === 0
    ? `${minutes / 60} h`
    : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;

/** The facts that matter for this sport, beyond the court and time. */
function facts(item: Item, unit: Unit, pricing: Pricing) {
  const minutes = unitSlotMinutes(unit, item.start);
  const list: string[] = [hours(minutes)];
  switch (unit.sport) {
    case "football":
      list.push(item.start >= FLOODLIT_FROM ? "Floodlit" : "Daylight");
      break;
    case "padel":
      list.push(unit.area === "indoor" ? "Indoor court" : "Outdoor court");
      if (item.rackets) list.push(`${item.rackets} racket rental`);
      break;
    case "basketball":
      list.push(
        isWeekend(item.date, pricing.holidays)
          ? "Weekend rate"
          : "Weekday rate",
        item.start >= PEAK_FROM ? "Peak hour" : "Off-peak",
      );
      break;
    case "swimming": {
      const { kids, adults, families } = swimmersOf(item);
      if (adults) list.push(`${adults} ${adults === 1 ? "adult" : "adults"}`);
      if (kids) list.push(`${kids} ${kids === 1 ? "kid" : "kids"}`);
      if (families)
        list.push(`${families} family ${families === 1 ? "pass" : "passes"}`);
      break;
    }
    case "cricket": {
      if (unit.area === "field") {
        const session = stadiumSlots.find((s) => s.start === item.start);
        if (session) list.unshift(`${session.name} session`);
      } else if (unit.area) {
        list.push(`${unit.area[0].toUpperCase()}${unit.area.slice(1)} net`);
      }
      break;
    }
  }
  return list;
}

const notes: Partial<Record<string, string>> = {
  swimming:
    "Silicone cap and goggles are required. Wear non-cotton swimwear and shower before entering.",
};

/**
 * What is being paid for: the sport, each day with the facts that matter for
 * it, and the price. Priced on the server, for one day or several.
 */
export function OrderSummary({
  items,
  pricing,
  paid,
  due,
}: {
  items: Item[];
  /** Current prices, or those a booking was paid at. */
  pricing: Pricing;
  /** Already paid, for a booking that exists. */
  paid?: number;
  /** Still to pay, when moving that booking. */
  due?: number;
}) {
  const quotes = items.map((item) => ({ item, ...quote(pricing, item) }));
  const first = quotes[0];
  if (!first) return null;
  const sportId = first.unit.sport;
  const sport = bookableSports.find((s) => s.id === sportId)!;
  const badge = sports.find((s) => s.id === sportId)!.badge;
  const Icon = sportIcons[sportId];
  const stadium = first.unit.area === "field";

  const sum = (pick: (q: (typeof quotes)[number]) => number) =>
    quotes.reduce((n, q) => n + pick(q), 0);
  const court = sum((q) => q.court);
  const rackets = sum((q) => q.rackets);
  const gear = sum((q) => q.addOns.reduce((n, a) => n + a.price, 0));
  const discount = sum((q) => q.discount);
  const total = sum((q) => q.total);
  const gearNames = [
    ...new Set(quotes.flatMap((q) => q.addOns.map((a) => a.name))),
  ];
  const days = quotes.length;
  const promo = first.item.promo;

  const [label, amount] =
    due !== undefined
      ? ["To pay", due]
      : paid !== undefined
        ? ["Paid", paid]
        : ["Total", total];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold",
            badge,
          )}
        >
          <Icon aria-hidden="true" className="size-4" />
          {stadium ? "Anvir Cricket Stadium" : sport.name}
        </p>
        {days > 1 && (
          <p className="text-sm font-semibold text-muted-foreground">
            {days} slots
          </p>
        )}
      </div>

      <ol className="space-y-2">
        {quotes.map(({ item, unit, total: dayTotal }) => {
          const [weekday, day, month] = formatDay(item.date)
            .replace(",", "")
            .split(" ");
          return (
            <li
              key={`${item.date}-${item.start}-${unit.id}`}
              className="flex gap-3 rounded-lg border p-3"
            >
              <div
                aria-hidden="true"
                className="grid w-14 shrink-0 place-items-center rounded-md bg-muted py-1 text-center leading-tight"
              >
                <span className="text-[0.6875rem] font-bold text-muted-foreground uppercase">
                  {weekday}
                </span>
                <span className="font-heading text-xl font-extrabold">
                  {day}
                </span>
                <span className="text-[0.6875rem]">{month}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  <span className="sr-only">{formatDay(item.date)}, </span>
                  {unit.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatSlot(
                    unit.sport,
                    item.start,
                    unitSlotMinutes(unit, item.start),
                  )}
                </p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {facts(item, unit, pricing).map((fact) => (
                    <li
                      key={fact}
                      className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium"
                    >
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
              {days > 1 && (
                <p className="shrink-0 text-sm font-semibold tabular-nums">
                  {formatBdt(dayTotal)}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <dl className="space-y-2 border-t pt-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">
            {sportId === "swimming"
              ? "Pool passes"
              : stadium
                ? "Stadium hire"
                : "Court hire"}
            {days > 1 && ` × ${days} slots`}
          </dt>
          <dd className="font-semibold tabular-nums">{formatBdt(court)}</dd>
        </div>
        {rackets > 0 && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Racket rental</dt>
            <dd className="font-semibold tabular-nums">{formatBdt(rackets)}</dd>
          </div>
        )}
        {gear > 0 && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">
              {gearNames.join(", ")}
              {days > 1 && ` × ${days} slots`}
            </dt>
            <dd className="font-semibold tabular-nums">{formatBdt(gear)}</dd>
          </div>
        )}
        {discount > 0 && (
          <div className="flex justify-between gap-4 text-status-paid">
            <dt>Promo {promo}</dt>
            <dd className="font-semibold tabular-nums">
              − {formatBdt(discount)}
            </dd>
          </div>
        )}
        {due !== undefined && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Already paid</dt>
            <dd className="font-semibold tabular-nums">
              {formatBdt(paid ?? 0)}
            </dd>
          </div>
        )}
        <div className="flex items-end justify-between border-t pt-3">
          <dt className="text-base font-bold">{label}</dt>
          <dd className="font-heading text-2xl font-extrabold tabular-nums">
            {formatBdt(amount)}
          </dd>
        </div>
      </dl>

      {notes[sportId] && (
        <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
          {notes[sportId]}
        </p>
      )}
    </div>
  );
}
