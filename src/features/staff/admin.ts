/**
 * What only an admin may do, from docs/BUSINESS_RULES.md. Server only. Callers
 * must have checked the role.
 */
import { randomUUID } from "node:crypto";

import type { BookingStore, SlotRef } from "@/data/booking-store";
import { seedBallBoys, slotKey } from "@/data/ball-boys";
import type { Rates } from "@/data/rates";
import type { StaffRole } from "@/data/staff";
import { bookableSports, units, type BookableSportId } from "@/data/units";
import {
  CLOSES,
  OPENS,
  slotMinutes,
  slotStarts,
  startsAt,
  venueClock,
} from "@/features/booking/rules";
import {
  activeBookings,
  clash,
  findUnit,
  isTaken,
} from "@/features/booking/service";
import { isSellable } from "@/features/staff/service";

export type Done = { ok: true } | { ok: false; error: string };

const done: Done = { ok: true };
const fail = (error: string): Done => ({ ok: false, error });

/** What a booking or a live hold has on this floor space, still to be played. */
function inTheWay(
  store: BookingStore,
  resources: string[],
  now: Date,
  covers: (date: string, from: number, to: number) => boolean,
) {
  const hits = (slot: SlotRef) => {
    const unit = findUnit(slot.unitId)!;
    const to = slot.start + slotMinutes(unit.sport);
    return (
      startsAt(slot.date, to) > now.getTime() &&
      unit.resources.some((r) => resources.includes(r)) &&
      covers(slot.date, slot.start, to)
    );
  };
  const booked = activeBookings(store).filter(hits);
  if (booked.length > 0) {
    const references = booked.slice(0, 5).map((b) => b.reference);
    const more = booked.length > 5 ? " and others" : "";
    return `Move or cancel these first: ${references.join(", ")}${more}.`;
  }
  const paying = [...store.holds.values()].some(
    (hold) => hold.expiresAt > now.getTime() && hits(hold),
  );
  return paying
    ? "A customer is paying for that time. Try again in 10 minutes."
    : null;
}

export function addBlock(
  store: BookingStore,
  request: {
    sport: BookableSportId;
    /** Absent for every court of the sport. */
    unitId?: string;
    date: string;
    from: number;
    to: number;
    reason: string;
  },
  now: Date,
  by?: string,
): Done {
  const { date, from, to } = request;
  const sport = bookableSports.find((item) => item.id === request.sport);
  const chosen = units.filter(
    (unit) =>
      unit.sport === request.sport &&
      (!request.unitId || unit.id === request.unitId),
  );
  if (!sport || chosen.length === 0) return fail("That court does not exist.");
  if (from < OPENS || to > CLOSES || from >= to) {
    return fail("Choose an end after the start, within opening hours.");
  }
  if (date < venueClock(now).date || startsAt(date, to) <= now.getTime()) {
    return fail("That time has passed.");
  }
  const resources = [...new Set(chosen.flatMap((unit) => unit.resources))];
  const overlaps = (day: string, start: number, end: number) =>
    day === date && start < to && from < end;
  const blocked = store.venue.blocks.some(
    (block) =>
      overlaps(block.date, block.from, block.to) &&
      block.resources.some((r) => resources.includes(r)),
  );
  if (blocked) return fail("Part of that time is already blocked.");
  const problem = inTheWay(store, resources, now, overlaps);
  if (problem) return fail(problem);

  const court = request.unitId ? chosen[0].name : "all courts";
  store.venue.blocks.push({
    id: randomUUID(),
    resources,
    label: `${sport.name}, ${court}`,
    date,
    from,
    to,
    reason: request.reason,
    by,
    at: now.getTime(),
  });
  return done;
}

export function removeBlock(store: BookingStore, id: string): Done {
  const index = store.venue.blocks.findIndex((block) => block.id === id);
  if (index < 0) return fail("That block has already been removed.");
  store.venue.blocks.splice(index, 1);
  return done;
}

/** A closed court is not sold to anyone until it is reopened. */
export function setUnitOpen(
  store: BookingStore,
  unitId: string,
  open: boolean,
  now: Date,
): Done {
  const unit = findUnit(unitId);
  if (!unit) return fail("That court does not exist.");
  if (open) {
    store.venue.closedUnits.delete(unitId);
    return done;
  }
  const problem = inTheWay(store, unit.resources, now, () => true);
  if (problem) return fail(problem);
  store.venue.closedUnits.add(unitId);
  return done;
}

export function cancelBooking(
  store: BookingStore,
  request: { reference: string; reason: string; refund: number },
  staffId: string,
  now: Date,
): Done {
  const booking = store.bookings.get(request.reference);
  if (!booking) return fail("That booking was not found.");
  if (booking.cancelled) return fail("That booking is already cancelled.");
  const { refund, reason } = request;
  if (!Number.isInteger(refund) || refund < 0 || refund > booking.total) {
    return fail("A refund is from 0 up to what was paid.");
  }
  booking.cancelled = { at: now.getTime(), by: staffId, reason, refund };
  return done;
}

/**
 * An admin may move any booking to a free time of the same sport. What was
 * paid stays, and the customer keeps their own one move.
 */
export function adminMove(
  store: BookingStore,
  request: SlotRef & { reference: string },
  now: Date,
): Done {
  const booking = store.bookings.get(request.reference);
  if (!booking || booking.cancelled) return fail("That booking cannot move.");
  const unit = findUnit(request.unitId);
  if (!unit || !slotStarts(unit.sport).includes(request.start)) {
    return fail("That slot does not exist.");
  }
  if (unit.sport !== findUnit(booking.unitId)!.sport) {
    return fail("A booking can only move within the same sport.");
  }
  if (!isSellable(unit.sport, request.date, request.start, now)) {
    return fail("That time can no longer be sold.");
  }
  const { unitId, date, start } = request;
  if (isTaken(store, { unitId, date, start }, "", now, booking.reference)) {
    return fail("That slot is not free.");
  }
  Object.assign(booking, { unitId, date, start });
  return done;
}

/**
 * Puts a ball boy on a booked slot that has not finished, or takes one off
 * (`ballBoyId` empty). One ball boy cannot be on two overlapping slots.
 */
export function assignBallBoy(
  store: BookingStore,
  request: SlotRef & { ballBoyId: string },
  now: Date,
): Done {
  const unit = findUnit(request.unitId);
  if (!unit || !slotStarts(unit.sport).includes(request.start)) {
    return fail("That slot does not exist.");
  }
  const { unitId, date, start } = request;
  const end = start + slotMinutes(unit.sport);
  if (startsAt(date, end) <= now.getTime()) {
    return fail("That time has passed.");
  }
  const key = slotKey({ unitId, date, start });
  if (!request.ballBoyId) {
    store.ballBoyAssignments.delete(key);
    return done;
  }
  const booked =
    activeBookings(store).some((b) =>
      clash({ unitId, date, start }, unit, b),
    ) || unit.resources.some((r) => store.sampleTaken(r, date, start));
  if (!booked) return fail("Only a booked slot needs a ball boy.");
  if (!store.ballBoys?.length) {
    store.ballBoys = structuredClone(seedBallBoys);
  }
  const boy = store.ballBoys.find((item) => item.id === request.ballBoyId);
  if (!boy || !boy.active) return fail("That ball boy was not found.");
  for (const [other, boyId] of store.ballBoyAssignments) {
    if (boyId !== boy.id || other === key) continue;
    const [otherUnitId, otherDate, otherStart] = other.split("|");
    const otherUnit = findUnit(otherUnitId);
    if (!otherUnit || otherDate !== date) continue;
    const from = Number(otherStart);
    if (from < end && start < from + slotMinutes(otherUnit.sport)) {
      return fail(`${boy.name} is already on another court at that time.`);
    }
  }
  store.ballBoyAssignments.set(key, boy.id);
  return done;
}

export function setRates(store: BookingStore, rates: Rates): Done {
  store.venue.rates = structuredClone(rates);
  return done;
}

export function addHoliday(store: BookingStore, date: string, now: Date): Done {
  if (date < venueClock(now).date) return fail("That day has passed.");
  if (store.venue.holidays.includes(date)) {
    return fail("That day is already a holiday.");
  }
  store.venue.holidays = [...store.venue.holidays, date].sort();
  return done;
}

export function removeHoliday(store: BookingStore, date: string): Done {
  store.venue.holidays = store.venue.holidays.filter((day) => day !== date);
  return done;
}

export function addStaff(
  store: BookingStore,
  request: { name: string; role: StaffRole },
): Done {
  const name = request.name.trim();
  const taken = store.staff.some(
    (item) => item.name.toLowerCase() === name.toLowerCase(),
  );
  if (taken) return fail("That name is already used.");
  store.staff.push({
    id: randomUUID(),
    name,
    role: request.role,
    active: true,
  });
  return done;
}

/** Accounts are switched off, never deleted, so old records keep a name. */
export function setStaffActive(
  store: BookingStore,
  staffId: string,
  active: boolean,
  actingId: string,
): Done {
  const account = store.staff.find((item) => item.id === staffId);
  if (!account) return fail("That account was not found.");
  // So at least one admin always remains.
  if (!active && staffId === actingId) {
    return fail("You cannot switch off your own account.");
  }
  account.active = active;
  if (!active) {
    for (const [token, session] of store.staffSessions) {
      if (session.staffId === staffId) store.staffSessions.delete(token);
    }
  }
  return done;
}

/** Money by day of play, between two dates inclusive. */
export function report(store: BookingStore, from: string, to: string) {
  const inRange = [...store.bookings.values()].filter(
    (b) => b.date >= from && b.date <= to,
  );
  const total = (label: string, list: typeof inRange) => {
    const paid = list.reduce((sum, b) => sum + b.total, 0);
    const refunded = list.reduce((s, b) => s + (b.cancelled?.refund ?? 0), 0);
    return {
      label,
      bookings: list.filter((b) => !b.cancelled).length,
      cancelled: list.filter((b) => b.cancelled).length,
      paid,
      refunded,
      net: paid - refunded,
    };
  };
  return {
    all: total("All bookings", inRange),
    bySport: bookableSports.map((sport) =>
      total(
        sport.name,
        inRange.filter((b) => findUnit(b.unitId)!.sport === sport.id),
      ),
    ),
    byChannel: [
      total(
        "Online",
        inRange.filter((b) => !b.takenBy),
      ),
      total(
        "Walk-in (cash)",
        inRange.filter((b) => b.takenBy),
      ),
    ],
    byStaff: store.staff
      .map((account) =>
        total(
          account.name,
          inRange.filter((b) => b.takenBy === account.id),
        ),
      )
      .filter((row) => row.paid > 0),
  };
}

export type ReportRow = ReturnType<typeof report>["all"];
