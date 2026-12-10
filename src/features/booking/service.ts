/**
 * Availability, holds and confirmation. Server only. Every function takes the
 * time as an argument, and each check and write happens without an await in
 * between, so two requests cannot take the same slot.
 */
import { randomInt, randomUUID } from "node:crypto";

import type {
  Booking,
  BookingStore,
  Customer,
  Extras,
  Hold,
  Pricing,
  SlotRef,
  Swimmers,
  Venue,
} from "@/data/booking-store";
import { promos } from "@/data/promos";
import { units, type BookableSportId, type Unit } from "@/data/units";
import {
  chosenAddOns,
  discountOn,
  HOLD_MINUTES,
  isBookableTime,
  MAX_RACKETS,
  racketPrice,
  rescheduleBlock,
  slotPrice,
  swimmerPrice,
  swimmersOf,
  unitSlotMinutes,
  unitSlotStarts,
} from "@/features/booking/rules";

export const findUnit = (id: string) => units.find((unit) => unit.id === id);

export function clash(slot: SlotRef, unit: Unit, other: SlotRef) {
  const otherUnit = findUnit(other.unitId)!;
  return (
    slot.date === other.date &&
    unit.resources.some((r) => otherUnit.resources.includes(r)) &&
    slot.start < other.start + unitSlotMinutes(otherUnit) &&
    other.start < slot.start + unitSlotMinutes(unit)
  );
}

/** Bookings that still occupy their slot. */
export const activeBookings = (store: BookingStore) =>
  [...store.bookings.values()].filter((booking) => !booking.cancelled);

const shares = (a: string[], b: string[]) => a.some((r) => b.includes(r));

/** Closed floor closes every unit that uses it. */
export const isClosed = (venue: Venue, unit: Unit) =>
  [...venue.closedUnits].some((id) =>
    shares(findUnit(id)!.resources, unit.resources),
  );

/** Why the admin has taken this slot off sale, if they have. */
export function offSale(venue: Venue, slot: SlotRef, unit: Unit) {
  if (isClosed(venue, unit)) return { closed: true as const };
  const block = venue.blocks.find(
    (item) =>
      item.date === slot.date &&
      shares(item.resources, unit.resources) &&
      slot.start < item.to &&
      item.from < slot.start + unitSlotMinutes(unit),
  );
  return (
    block && { closed: false as const, reason: block.reason, id: block.id }
  );
}

/** A visitor's own hold does not count against them: choosing again moves it. */
export function isTaken(
  store: BookingStore,
  slot: SlotRef,
  visitorId: string,
  now: Date,
  /** A booking being moved does not stand in its own way. */
  moving?: string,
) {
  const unit = findUnit(slot.unitId)!;
  // A pool takes many swimmers at once, so only the admin can close a slot.
  if (unit.sport === "swimming")
    return Boolean(offSale(store.venue, slot, unit));
  return (
    Boolean(offSale(store.venue, slot, unit)) ||
    unit.resources.some((r) => store.sampleTaken(r, slot.date, slot.start)) ||
    activeBookings(store).some(
      (b) => b.reference !== moving && clash(slot, unit, b),
    ) ||
    [...store.holds.values()].some(
      (hold) =>
        hold.visitorId !== visitorId &&
        hold.expiresAt > now.getTime() &&
        clash(slot, unit, hold),
    )
  );
}

export type SlotOffer = {
  start: number;
  price: number;
  taken: boolean;
  /** The time the booking being moved already has. */
  current?: boolean;
};
export type UnitOffer = {
  id: string;
  name: string;
  area?: Unit["area"];
  slotMinutes: number;
  slots: SlotOffer[];
};

const sameSlot = (a: SlotRef, b: SlotRef) =>
  a.unitId === b.unitId && a.date === b.date && a.start === b.start;

/** Slots still to start on a date, unit by unit. */
export function availability(
  store: BookingStore,
  query: {
    sport: BookableSportId;
    date: string;
    area?: Unit["area"];
    moving?: Booking;
  },
  visitorId: string,
  now: Date,
): UnitOffer[] {
  const { moving } = query;
  return units
    .filter(
      (unit) =>
        unit.sport === query.sport &&
        (!query.area || unit.area === query.area) &&
        !isClosed(store.venue, unit),
    )
    .map((unit) => {
      const starts = unitSlotStarts(unit).filter((start) =>
        isBookableTime(query.date, start, now),
      );
      return {
        id: unit.id,
        name: unit.name,
        area: unit.area,
        slotMinutes: unitSlotMinutes(unit),
        slots: starts.map((start) => {
          const slot = { unitId: unit.id, date: query.date, start };
          const current = moving ? sameSlot(slot, moving) : false;
          return {
            start,
            price: slotPrice(unit, query.date, start, store.venue),
            current,
            taken:
              current ||
              isTaken(store, slot, visitorId, now, moving?.reference),
          };
        }),
      };
    });
}

export type Failure = { ok: false; error: string };

const fail = (error: string): Failure => ({ ok: false, error });
const gone = "That slot has just been taken. Choose another one.";
const expired = "Your 10 minutes ran out. Choose the slot again.";

/** The booking, if this mobile number may move it now. */
export function movable(
  store: BookingStore,
  reference: string,
  phone: string | undefined,
  now: Date,
): { ok: true; booking: Booking } | Failure {
  const booking = store.bookings.get(reference);
  if (!booking || booking.customer.phone !== phone) {
    return fail("That booking was not found.");
  }
  if (booking.cancelled) return fail("That booking was cancelled.");
  const block = rescheduleBlock(booking, now);
  if (block === "moved") return fail("A booking can be moved only once.");
  if (block) {
    return fail("A booking cannot be moved less than 24 hours before it.");
  }
  return { ok: true, booking };
}

export function bookingsFor(store: BookingStore, phone: string) {
  return [...store.bookings.values()]
    .filter((booking) => booking.customer.phone === phone)
    .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
}

/** The percentage a code takes off, or 0 when there is no such code. */
export function promoPercent(code = "") {
  const key = code.trim().toUpperCase();
  return Object.hasOwn(promos, key) ? promos[key] : 0;
}

export function createHold(
  store: BookingStore,
  request: SlotRef & {
    rackets: number;
    swimmers?: Swimmers;
    addOns?: string[];
    promo?: string;
    rescheduleOf?: string;
  },
  visitorId: string,
  now: Date,
): { ok: true; hold: Hold } | Failure {
  const unit = findUnit(request.unitId);
  if (!unit || !unitSlotStarts(unit).includes(request.start)) {
    return fail("That slot does not exist.");
  }
  if (!isBookableTime(request.date, request.start, now)) {
    return fail("That time can no longer be booked.");
  }
  let moving: Booking | undefined;
  if (request.rescheduleOf) {
    const phone = store.customers.get(visitorId)?.phone;
    const move = movable(store, request.rescheduleOf, phone, now);
    if (!move.ok) return move;
    moving = move.booking;
    if (unit.sport !== findUnit(moving.unitId)!.sport) {
      return fail("A booking can only move within the same sport.");
    }
    if (sameSlot(request, moving)) return fail("That is your current time.");
  }
  // A moved booking keeps its rackets, add-ons and promo.
  const rackets =
    moving?.rackets ?? (unit.sport === "padel" ? request.rackets : 0);
  if (!Number.isInteger(rackets) || rackets < 0 || rackets > MAX_RACKETS) {
    return fail(`Choose up to ${MAX_RACKETS} rackets.`);
  }
  let swimmers: Swimmers | undefined;
  if (unit.sport === "swimming") {
    swimmers = moving ? swimmersOf(moving) : request.swimmers;
    if (!swimmers || swimmers.kids + swimmers.adults + swimmers.families < 1) {
      return fail("Choose at least one swimmer.");
    }
  }
  const addOns = moving?.addOns ?? [...new Set(request.addOns)];
  if (chosenAddOns(unit.sport, addOns, unit.area).length !== addOns.length) {
    return fail("That add-on is not offered for this sport.");
  }
  const promo = moving
    ? moving.promo
    : request.promo?.trim().toUpperCase() || undefined;
  if (promo && !promoPercent(promo)) {
    return fail("That promo code is not valid.");
  }
  if (isTaken(store, request, visitorId, now, moving?.reference)) {
    return fail(gone);
  }

  // One hold per visitor, and drop anyone's that ran out.
  for (const [id, hold] of store.holds) {
    if (hold.visitorId === visitorId || hold.expiresAt <= now.getTime()) {
      store.holds.delete(id);
    }
  }
  const hold: Hold = {
    id: randomUUID(),
    visitorId,
    unitId: unit.id,
    date: request.date,
    start: request.start,
    rackets,
    swimmers,
    addOns,
    promo,
    expiresAt: now.getTime() + HOLD_MINUTES * 60_000,
    rescheduleOf: moving?.reference,
  };
  store.holds.set(hold.id, hold);
  return { ok: true, hold };
}

/** Only the visitor who made a hold can see it, and only while it lasts. */
export function getHold(
  store: BookingStore,
  id: string,
  visitorId: string,
  now: Date,
) {
  const hold = store.holds.get(id);
  return hold?.visitorId === visitorId && hold.expiresAt > now.getTime()
    ? hold
    : undefined;
}

export function quote(pricing: Pricing, slot: SlotRef & Extras) {
  const unit = findUnit(slot.unitId)!;
  const court =
    unit.sport === "swimming"
      ? swimmerPrice(swimmersOf(slot), pricing.rates)
      : slotPrice(unit, slot.date, slot.start, pricing);
  const rackets = racketPrice(unit, slot.rackets, pricing);
  const addOns = chosenAddOns(unit.sport, slot.addOns, unit.area);
  const gear = addOns.reduce((sum, item) => sum + item.price, 0);
  const discount = discountOn(court, promoPercent(slot.promo));
  const total = court + rackets + gear - discount;
  return { unit, court, rackets, addOns, discount, total };
}

/** What is still to pay when moving: only a rise in price. */
export function amountDue(
  pricing: Pricing,
  slot: SlotRef & Extras,
  paid: number,
) {
  return Math.max(0, quote(pricing, slot).total - paid);
}

/** A copy, so later price changes leave a paid booking alone. */
export const priceSnapshot = ({ rates, holidays }: Pricing): Pricing =>
  structuredClone({ rates, holidays });

const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function newReference() {
  const code = Array.from({ length: 6 }, () => letters[randomInt(32)]);
  return `ABG-${code.join("")}`;
}

/** Turns a paid hold into a booking. The price is worked out again here. */
export function confirmHold(
  store: BookingStore,
  holdId: string,
  visitorId: string,
  customer: Customer,
  now: Date,
  /** The amount the payment screen showed. */
  shown?: number,
): { ok: true; booking: Booking } | Failure {
  // A second press of the pay button gets the same booking back.
  const done = [...store.bookings.values()].find(
    (b) => b.holdId === holdId && b.visitorId === visitorId,
  );
  if (done) return { ok: true, booking: done };

  const hold = getHold(store, holdId, visitorId, now);
  if (!hold) return fail(expired);
  if (!isBookableTime(hold.date, hold.start, now)) {
    return fail("That time can no longer be booked.");
  }
  if (isTaken(store, hold, visitorId, now, hold.rescheduleOf)) {
    return fail(gone);
  }

  const changed = "The price has changed. Check the new amount and pay again.";
  if (hold.rescheduleOf) {
    const move = movable(store, hold.rescheduleOf, customer.phone, now);
    if (!move.ok) return move;
    const due = amountDue(store.venue, hold, move.booking.total);
    if (shown !== undefined && shown !== due) return fail(changed);
    Object.assign(move.booking, {
      unitId: hold.unitId,
      date: hold.date,
      start: hold.start,
      total: move.booking.total + due,
      pricing: priceSnapshot(store.venue),
      rescheduled: true,
      holdId,
      visitorId,
    });
    store.holds.delete(holdId);
    return { ok: true, booking: move.booking };
  }

  const { total } = quote(store.venue, hold);
  if (shown !== undefined && shown !== total) return fail(changed);
  const booking: Booking = {
    reference: newReference(),
    holdId,
    visitorId,
    unitId: hold.unitId,
    date: hold.date,
    start: hold.start,
    rackets: hold.rackets,
    swimmers: hold.swimmers,
    addOns: hold.addOns,
    promo: hold.promo,
    total,
    pricing: priceSnapshot(store.venue),
    customer,
  };
  store.bookings.set(booking.reference, booking);
  store.holds.delete(holdId);
  return { ok: true, booking };
}
