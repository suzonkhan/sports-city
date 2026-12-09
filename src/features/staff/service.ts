/** What the front desk sees and does. Callers must have checked the role. */
import { randomUUID } from "node:crypto";

import type { Booking, BookingStore, SlotRef } from "@/data/booking-store";
import { bookableSports, units, type BookableSportId } from "@/data/units";
import {
  bookableDates,
  chosenAddOns,
  MAX_RACKETS,
  slotMinutes,
  slotPrice,
  slotStarts,
  startsAt,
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
  sport: BookableSportId,
  date: string,
  start: number,
  now: Date,
) {
  const ends = startsAt(date, start + slotMinutes(sport));
  return bookableDates(now).includes(date) && ends > now.getTime();
}

export type Cell = {
  start: number;
  price: number;
  /** "sample" is invented occupancy with no booking behind it. */
  state: "free" | "booked" | "held" | "sample" | "ended" | "blocked" | "closed";
  reference?: string;
  /** Why the admin blocked it. */
  reason?: string;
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
      cells: slotStarts(sport).map((start): Cell => {
        const slot: SlotRef = { unitId: unit.id, date, start };
        const cell = {
          start,
          price: slotPrice(unit, date, start, store.venue),
        };
        const booking = bookings.find((b) => clash(slot, unit, b));
        if (booking) {
          return { ...cell, state: "booked", reference: booking.reference };
        }
        if (holds.some((hold) => clash(slot, unit, hold))) {
          return { ...cell, state: "held" };
        }
        const off = offSale(store.venue, slot, unit);
        if (off) {
          return off.closed
            ? { ...cell, state: "closed" }
            : { ...cell, state: "blocked", reason: off.reason };
        }
        if (unit.resources.some((r) => store.sampleTaken(r, date, start))) {
          return { ...cell, state: "sample" };
        }
        return {
          ...cell,
          state: isSellable(sport, date, start, now) ? "free" : "ended",
        };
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
  if (!unit || !slotStarts(unit.sport).includes(request.start)) {
    return { ok: false, error: "That slot does not exist." };
  }
  if (!isSellable(unit.sport, request.date, request.start, now)) {
    return { ok: false, error: "That time can no longer be sold." };
  }
  const rackets = unit.sport === "padel" ? request.rackets : 0;
  if (!Number.isInteger(rackets) || rackets < 0 || rackets > MAX_RACKETS) {
    return { ok: false, error: `Choose up to ${MAX_RACKETS} rackets.` };
  }
  const addOns = [...new Set(request.addOns)];
  if (chosenAddOns(unit.sport, addOns).length !== addOns.length) {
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
    unit: unit.name,
    date: booking.date,
    start: booking.start,
    rackets: booking.rackets,
    addOns: chosenAddOns(unit.sport, booking.addOns).map((item) => item.name),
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
