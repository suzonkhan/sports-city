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
import {
  MAX_HOLD_SLOTS,
  MAX_STADIUM_SLOTS,
} from "@/features/booking/hold-limits";
import { stadiumSlots } from "@/data/stadium";
import { matchTaken } from "@/features/stadium/occupancy";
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
    slot.start < other.start + unitSlotMinutes(otherUnit, other.start) &&
    other.start < slot.start + unitSlotMinutes(unit, slot.start)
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
      item.from < slot.start + unitSlotMinutes(unit, slot.start),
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
  // The stadium is sold by the session, with overlapping sessions excluded.
  if (unit.area === "field") {
    const session = stadiumSlots.find((item) => item.start === slot.start);
    return (
      Boolean(offSale(store.venue, slot, unit)) ||
      !session ||
      matchTaken(store, { date: slot.date, slotId: session.id }) ||
      [...store.holds.values()].some(
        (hold) =>
          hold.visitorId !== visitorId &&
          hold.expiresAt > now.getTime() &&
          clash(slot, unit, hold),
      )
    );
  }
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
  /** Length when sessions differ, as at the stadium. */
  minutes?: number;
  /** Shown instead of the time, as at the stadium. */
  label?: string;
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
            ...(unit.area === "field" && {
              minutes: unitSlotMinutes(unit, start),
              label: stadiumSlots.find((item) => item.start === start)?.name,
            }),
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

type HoldRequest = SlotRef & {
  rackets: number;
  swimmers?: Swimmers;
  addOns?: string[];
  promo?: string;
  rescheduleOf?: string;
};

/** Checks one requested slot and works out what its hold would carry. */
function prepareHold(
  store: BookingStore,
  request: HoldRequest,
  visitorId: string,
  now: Date,
):
  | {
      ok: true;
      fields: Omit<Hold, "id" | "visitorId" | "expiresAt" | "groupId">;
    }
  | Failure {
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
  return {
    ok: true,
    fields: {
      unitId: unit.id,
      date: request.date,
      start: request.start,
      rackets,
      swimmers,
      addOns,
      promo,
      rescheduleOf: moving?.reference,
    },
  };
}

/**
 * Holds every requested slot for 10 minutes, or none. Several slots are
 * several slots of one order and share a group id.
 */
export function createHolds(
  store: BookingStore,
  requests: HoldRequest[],
  visitorId: string,
  now: Date,
): { ok: true; holds: Hold[] } | Failure {
  if (requests.length < 1 || requests.length > MAX_HOLD_SLOTS) {
    return fail(`Choose 1 to ${MAX_HOLD_SLOTS} slots.`);
  }
  if (requests.length > 1) {
    if (requests.some((item) => item.rescheduleOf)) {
      return fail("A booking is moved one day at a time.");
    }
    const stadium = requests.map(
      (item) => findUnit(item.unitId)?.area === "field",
    );
    if (stadium.some((x) => x !== stadium[0])) {
      return fail("Stadium sessions and nets are booked separately.");
    }
    if (stadium[0] && requests.length > MAX_STADIUM_SLOTS) {
      return fail(`Choose up to ${MAX_STADIUM_SLOTS} stadium sessions.`);
    }
    for (let i = 0; i < requests.length; i++) {
      for (let j = i + 1; j < requests.length; j++) {
        const a = findUnit(requests[i].unitId);
        const b = findUnit(requests[j].unitId);
        if (a && b && clash(requests[i], a, requests[j])) {
          return fail("Two of the chosen slots overlap.");
        }
      }
    }
    const sports = new Set(
      requests.map((item) => findUnit(item.unitId)?.sport),
    );
    if (sports.size !== 1) return fail("Choose one sport at a time.");
  }
  const prepared = [];
  for (const request of requests) {
    const result = prepareHold(store, request, visitorId, now);
    if (!result.ok) return result;
    prepared.push(result.fields);
  }

  // One order per visitor, and drop anyone's that ran out.
  for (const [id, hold] of store.holds) {
    if (hold.visitorId === visitorId || hold.expiresAt <= now.getTime()) {
      store.holds.delete(id);
    }
  }
  const groupId = prepared.length > 1 ? randomUUID() : undefined;
  const holds = prepared.map((fields): Hold => {
    const hold: Hold = {
      ...fields,
      id: randomUUID(),
      visitorId,
      expiresAt: now.getTime() + HOLD_MINUTES * 60_000,
      groupId,
    };
    store.holds.set(hold.id, hold);
    return hold;
  });
  return { ok: true, holds };
}

export function createHold(
  store: BookingStore,
  request: HoldRequest,
  visitorId: string,
  now: Date,
): { ok: true; hold: Hold } | Failure {
  const result = createHolds(store, [request], visitorId, now);
  return result.ok ? { ok: true, hold: result.holds[0] } : result;
}

/** Holds made together with this one, soonest day first. */
export function holdGroup(store: BookingStore, hold: Hold) {
  const group = hold.groupId
    ? [...store.holds.values()].filter(
        (item) =>
          item.groupId === hold.groupId && item.visitorId === hold.visitorId,
      )
    : [hold];
  return group.sort(
    (a, b) => a.date.localeCompare(b.date) || a.start - b.start,
  );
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

/** The days paid together in one checkout, soonest first. */
export const bookingGroup = (store: BookingStore, booking: Booking) =>
  booking.groupId
    ? [...store.bookings.values()]
        .filter(
          (item) =>
            item.groupId === booking.groupId &&
            item.customer.phone === booking.customer.phone,
        )
        .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)
    : [booking];

/** What one checkout of several days costs, by each day's own price. */
export const groupTotal = (pricing: Pricing, holds: Hold[]) =>
  holds.reduce((sum, hold) => sum + quote(pricing, hold).total, 0);

/**
 * Pays every day of an order or none. A single day is an ordinary booking; a
 * second press of the pay button returns the same bookings.
 */
export function confirmGroup(
  store: BookingStore,
  holdId: string,
  visitorId: string,
  customer: Customer,
  now: Date,
  shown?: number,
): { ok: true; bookings: Booking[] } | Failure {
  const done = [...store.bookings.values()].find(
    (b) => b.holdId === holdId && b.visitorId === visitorId,
  );
  if (done) return { ok: true, bookings: bookingGroup(store, done) };

  const first = getHold(store, holdId, visitorId, now);
  if (!first) return fail(expired);
  const group = holdGroup(store, first);
  if (group.length === 1) {
    const result = confirmHold(store, holdId, visitorId, customer, now, shown);
    return result.ok ? { ok: true, bookings: [result.booking] } : result;
  }
  for (const hold of group) {
    if (!getHold(store, hold.id, visitorId, now)) return fail(expired);
    if (!isBookableTime(hold.date, hold.start, now)) {
      return fail("That time can no longer be booked.");
    }
    if (isTaken(store, hold, visitorId, now)) return fail(gone);
  }
  if (shown !== undefined && shown !== groupTotal(store.venue, group)) {
    return fail("The price has changed. Check the new amount and pay again.");
  }
  const groupId = randomUUID();
  const bookings: Booking[] = [];
  for (const hold of group) {
    const result = confirmHold(store, hold.id, visitorId, customer, now);
    if (!result.ok) return result;
    result.booking.groupId = groupId;
    bookings.push(result.booking);
  }
  return { ok: true, bookings };
}

/** A chosen day, as shown in the order beside the slots. */
export type BasketItem = {
  unitId: string;
  date: string;
  start: number;
  unitName: string;
  area?: Unit["area"];
  /** Session name, as at the stadium. */
  label?: string;
  minutes: number;
  price: number;
  /** Taken since it was chosen. */
  taken: boolean;
};

/** The chosen days that still exist and can still be booked. */
export function describeBasket(
  store: BookingStore,
  picks: SlotRef[],
  visitorId: string,
  now: Date,
  moving?: string,
): BasketItem[] {
  return picks.flatMap((pick) => {
    const unit = findUnit(pick.unitId);
    if (
      !unit ||
      !unitSlotStarts(unit).includes(pick.start) ||
      !isBookableTime(pick.date, pick.start, now)
    ) {
      return [];
    }
    return [
      {
        ...pick,
        unitName: unit.name,
        area: unit.area,
        label:
          unit.area === "field"
            ? stadiumSlots.find((item) => item.start === pick.start)?.name
            : undefined,
        minutes: unitSlotMinutes(unit, pick.start),
        price: slotPrice(unit, pick.date, pick.start, store.venue),
        taken: isTaken(store, pick, visitorId, now, moving),
      },
    ];
  });
}
