/** What the front desk sees and does. Callers must have checked the role. */
import { randomUUID } from "node:crypto";

import type {
  Block,
  Booking,
  BookingStore,
  Hold,
  SlotRef,
} from "@/data/booking-store";
import {
  bookableSports,
  units,
  type BookableSportId,
  type Unit,
} from "@/data/units";
import {
  bookableDates,
  chosenAddOns,
  MAX_RACKETS,
  slotPrice,
  startsAt,
  swimmersOf,
  unitSlotMinutes,
  unitSlotStarts,
} from "@/features/booking/rules";
import {
  activeBookings,
  clash,
  findUnit,
  isTaken,
  newReference,
  offSale,
  priceSnapshot,
  quote,
  type Failure,
} from "@/features/booking/service";

/** A walk-in customer may buy a slot that has started but not finished. */
export function isSellable(
  unitOrSport: Unit | BookableSportId,
  date: string,
  start: number,
  now: Date,
) {
  const duration =
    typeof unitOrSport === "string"
      ? units.find((u) => u.sport === unitOrSport)
        ? unitSlotMinutes(units.find((u) => u.sport === unitOrSport)!)
        : 60
      : unitSlotMinutes(unitOrSport);
  const ends = startsAt(date, start + duration);
  return bookableDates(now).includes(date) && ends > now.getTime();
}

export type Cell = {
  start: number;
  price: number;
  /** What the admin sees: only these four. */
  state: "free" | "booked" | "held" | "blocked";
  /** The slot has finished or is outside the bookable days. Viewable, not sellable. */
  past: boolean;
  /** Invented occupancy with no booking record behind it. */
  sample?: boolean;
  reference?: string;
  /** Hold id when state is "held". */
  holdId?: string;
  /** Expiry epoch ms when state is "held". */
  holdExpiresAt?: number;
  /** Why the admin blocked it. */
  reason?: string;
  /** Block id when state is "blocked". */
  blockId?: string;
};

export function daySchedule(
  store: BookingStore,
  sport: BookableSportId,
  date: string,
  now: Date,
) {
  const bookings = activeBookings(store);
  const holds = [...store.holds.values()].filter(
    (hold) => hold.expiresAt > now.getTime(),
  );
  return units
    .filter((unit) => unit.sport === sport)
    .map((unit) => ({
      id: unit.id,
      name: unit.name,
      cells: unitSlotStarts(unit).map((start): Cell => {
        const slot: SlotRef = { unitId: unit.id, date, start };
        const cell = {
          start,
          price: slotPrice(unit, date, start, store.venue),
          past: !isSellable(unit, date, start, now),
        };
        const booking = bookings.find((b) => clash(slot, unit, b));
        if (booking) {
          return { ...cell, state: "booked", reference: booking.reference };
        }
        const hold = holds.find((item) => clash(slot, unit, item));
        if (hold) {
          return {
            ...cell,
            state: "held",
            holdId: hold.id,
            holdExpiresAt: hold.expiresAt,
          };
        }
        const off = offSale(store.venue, slot, unit);
        if (off) {
          return off.closed
            ? { ...cell, state: "blocked", reason: "Court closed" }
            : {
                ...cell,
                state: "blocked",
                reason: off.reason,
                blockId: off.id,
              };
        }
        if (unit.resources.some((r) => store.sampleTaken(r, date, start))) {
          return { ...cell, state: "booked", sample: true };
        }
        return { ...cell, state: "free" };
      }),
    }));
}

/** A cash booking at the desk, recording who took it. */
export function walkIn(
  store: BookingStore,
  request: SlotRef & {
    rackets: number;
    addOns?: string[];
    name: string;
    phone: string;
    /** The amount the desk screen showed. */
    expected?: number;
  },
  staffId: string,
  now: Date,
): { ok: true; booking: Booking } | Failure {
  const unit = findUnit(request.unitId);
  if (unit?.area === "field") {
    return {
      ok: false,
      error:
        "The Anvir Cricket Stadium is booked by the session at /book/stadium.",
    };
  }
  if (!unit || !unitSlotStarts(unit).includes(request.start)) {
    return { ok: false, error: "That slot does not exist." };
  }
  if (!isSellable(unit, request.date, request.start, now)) {
    return { ok: false, error: "That time can no longer be sold." };
  }
  const rackets = unit.sport === "padel" ? request.rackets : 0;
  if (!Number.isInteger(rackets) || rackets < 0 || rackets > MAX_RACKETS) {
    return { ok: false, error: `Choose up to ${MAX_RACKETS} rackets.` };
  }
  const addOns = [...new Set(request.addOns)];
  if (chosenAddOns(unit.sport, addOns, unit.area).length !== addOns.length) {
    return { ok: false, error: "That add-on is not offered for this sport." };
  }
  // No visitor id matches, so anyone's hold blocks the desk too.
  if (isTaken(store, request, "", now)) {
    return { ok: false, error: "That slot has just been taken." };
  }
  const slot = {
    unitId: unit.id,
    date: request.date,
    start: request.start,
    rackets,
    // Promo codes are for online booking.
    addOns,
  };
  const { total } = quote(store.venue, slot);
  if (request.expected !== undefined && request.expected !== total) {
    return { ok: false, error: "The price has changed. Check it again." };
  }
  const booking: Booking = {
    ...slot,
    reference: newReference(),
    holdId: randomUUID(),
    // Random, so no visitor's cookie opens it. The number does.
    visitorId: randomUUID(),
    total,
    pricing: priceSnapshot(store.venue),
    customer: { name: request.name, phone: request.phone },
    takenBy: staffId,
  };
  store.bookings.set(booking.reference, booking);
  return { ok: true, booking };
}

export function describeBooking(store: BookingStore, booking: Booking) {
  const staffName = (id?: string) =>
    store.staff.find((item) => item.id === id)?.name;
  const unit = findUnit(booking.unitId)!;
  return {
    reference: booking.reference,
    sport: bookableSports.find((item) => item.id === unit.sport)!.name,
    sportId: unit.sport,
    unitId: booking.unitId,
    unit: unit.name,
    date: booking.date,
    start: booking.start,
    rackets: booking.rackets,
    swimmers: unit.sport === "swimming" ? swimmersOf(booking) : undefined,
    addOns: chosenAddOns(unit.sport, booking.addOns, unit.area).map(
      (item) => item.name,
    ),
    total: booking.total,
    name: booking.customer.name,
    phone: booking.customer.phone,
    moved: Boolean(booking.rescheduled),
    takenBy: staffName(booking.takenBy),
    cancelled: booking.cancelled && {
      reason: booking.cancelled.reason,
      refund: booking.cancelled.refund,
      by: staffName(booking.cancelled.by),
    },
  };
}

export type BookingView = ReturnType<typeof describeBooking>;

export function describeHold(store: BookingStore, hold: Hold) {
  const unit = findUnit(hold.unitId)!;
  const customer = store.customers.get(hold.visitorId);
  const { total } = quote(store.venue, hold);
  return {
    id: hold.id,
    sport: bookableSports.find((item) => item.id === unit.sport)!.name,
    sportId: unit.sport,
    unitId: hold.unitId,
    unit: unit.name,
    date: hold.date,
    start: hold.start,
    expiresAt: hold.expiresAt,
    rackets: hold.rackets,
    addOns: chosenAddOns(unit.sport, hold.addOns, unit.area).map(
      (item) => item.name,
    ),
    promo: hold.promo,
    total,
    customerName: customer?.name,
    customerPhone: customer?.phone,
    rescheduleOf: hold.rescheduleOf,
  };
}

export type HoldView = ReturnType<typeof describeHold>;

export function describeBlock(store: BookingStore, block: Block) {
  const staff = block.by
    ? store.staff.find((item) => item.id === block.by)
    : undefined;
  return {
    id: block.id,
    label: block.label,
    date: block.date,
    from: block.from,
    to: block.to,
    reason: block.reason,
    byName: staff?.name,
    byRole: staff
      ? staff.role === "admin"
        ? "Admin"
        : "Front desk"
      : undefined,
    at: block.at,
  };
}

export type BlockView = ReturnType<typeof describeBlock>;

/** All bookings, newest play date and start time first. */
export function listBookings(store: BookingStore) {
  return [...store.bookings.values()]
    .sort((a, b) => b.date.localeCompare(a.date) || b.start - a.start)
    .map((booking) => describeBooking(store, booking));
}

/** By reference, part of a mobile number, or part of a name. */
export function findBookings(store: BookingStore, query: string) {
  const text = query.trim().toLowerCase();
  const digits = text.replace(/[\s-]/g, "");
  if (text.length < 3) return [];
  return [...store.bookings.values()]
    .filter(
      (b) =>
        b.reference.toLowerCase() === text ||
        (/^\d+$/.test(digits) && b.customer.phone.includes(digits)) ||
        b.customer.name.toLowerCase().includes(text),
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.start - a.start)
    .slice(0, 20)
    .map((booking) => describeBooking(store, booking));
}
