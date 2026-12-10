import type { Extras, Pricing, SlotRef, Swimmers } from "@/data/booking-store";
import { bookableSports } from "@/data/units";
import {
  formatDay,
  formatSlot,
  swimmersOf,
  unitSlotMinutes,
} from "@/features/booking/rules";
import { quote } from "@/features/booking/service";
import { formatBdt } from "@/lib/format";

function passRows(swimmers: Swimmers, { rates }: Pricing): [string, string][] {
  return (
    [
      ["Kids", swimmers.kids, rates.swimmingKid],
      ["Adults", swimmers.adults, rates.swimming],
      ["Family pass", swimmers.families, rates.swimmingFamily],
    ] as const
  )
    .filter(([, qty]) => qty > 0)
    .map(([label, qty, price]) => [
      `${label} × ${qty}`,
      formatBdt(qty * price),
    ]);
}

/** What is being paid for, priced on the server. */
export function BookingSummary({
  pricing,
  slot,
  paid,
  due,
}: {
  /** Current prices, or those a booking was paid at. */
  pricing: Pricing;
  slot: SlotRef & Extras;
  /** Already paid, for a booking that exists. */
  paid?: number;
  /** Still to pay, when moving that booking. */
  due?: number;
}) {
  const { unit, court, rackets, addOns, discount, total } = quote(
    pricing,
    slot,
  );
  const sport = bookableSports.find((item) => item.id === unit.sport)!;
  const rows = [
    ["Sport", sport.name],
    ["Court", unit.name],
    ["Day", formatDay(slot.date)],
    ["Time", formatSlot(unit.sport, slot.start, unitSlotMinutes(unit))],
    ...(unit.sport === "swimming"
      ? passRows(swimmersOf(slot), pricing)
      : [["Court hire", formatBdt(court)]]),
    ...(rackets ? [[`Rackets × ${slot.rackets}`, formatBdt(rackets)]] : []),
    ...addOns.map((item) => [item.name, formatBdt(item.price)]),
    ...(discount ? [[`Promo ${slot.promo}`, `− ${formatBdt(discount)}`]] : []),
    ...(due === undefined ? [] : [["Already paid", formatBdt(paid ?? 0)]]),
  ];
  const [label, amount] =
    due !== undefined
      ? ["To pay", due]
      : paid !== undefined
        ? ["Paid", paid]
        : ["Total", total];
  return (
    <dl className="space-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right font-semibold">{value}</dd>
        </div>
      ))}
      <div className="flex justify-between border-t pt-3 text-lg font-bold">
        <dt>{label}</dt>
        <dd className="tabular-nums">{formatBdt(amount)}</dd>
      </div>
    </dl>
  );
}
