/**
 * Stadium bookings, payments, changes and reminder emails. Server only. Each
 * function takes the time as an argument and checks and writes without an
 * await between, so two requests cannot take the same session.
 */
import type { BookingStore } from "@/data/booking-store";
import {
  findStadiumSlot,
  STADIUM_NAME,
  stadiumSlots,
  type Match,
  type StadiumBooking,
  type StadiumMail,
  type StadiumSlotId,
} from "@/data/stadium";
import {
  addDays,
  formatDay,
  formatTime,
  venueClock,
} from "@/features/booking/rules";
import { newReference } from "@/features/booking/service";
import { activeStadium, matchTaken } from "@/features/stadium/occupancy";
import {
  amountAtBooking,
  changeBlock,
  consecutiveMatches,
  DEFAULT_THRESHOLD_HOURS,
  matchesProblem,
  MAX_THRESHOLD_HOURS,
  MIN_THRESHOLD_HOURS,
  nextToPay,
  overpaid,
  paidOf,
  planKindFor,
  reminderOwed,
  schedule,
  slotsClash,
  sortMatches,
  STADIUM_DAYS_AHEAD,
  totalOf,
} from "@/features/stadium/policy";
import { randomUUID } from "node:crypto";

export { activeStadium };

export type Failure = { ok: false; error: string };
const fail = (error: string): Failure => ({ ok: false, error });

/** Taken sessions by date for the days a customer can book, for the picker. */
export function takenByDate(store: BookingStore, now: Date) {
  const today = venueClock(now).date;
  const result: Record<string, StadiumSlotId[]> = {};
  for (let i = 0; i <= STADIUM_DAYS_AHEAD + 6; i++) {
    const date = addDays(today, i);
    result[date] = stadiumSlots
      .filter((slot) => matchTaken(store, { date, slotId: slot.id }))
      .map((slot) => slot.id);
  }
  return result;
}

const mailTime = (match: Match) => {
  const slot = findStadiumSlot(match.slotId)!;
  return `${formatDay(match.date)}, ${formatTime(slot.start)} to ${formatTime(slot.end)}`;
};

function send(
  store: BookingStore,
  booking: StadiumBooking,
  kind: StadiumMail["kind"],
  subject: string,
  body: string,
  now: Date,
) {
  store.stadium.outbox.unshift({
    id: randomUUID(),
    at: now.getTime(),
    reference: booking.reference,
    to: store.profiles.get(booking.customer.phone)?.email ?? null,
    kind,
    subject,
    body,
  });
  // Keep the demo outbox small.
  store.stadium.outbox.length = Math.min(store.stadium.outbox.length, 200);
}

export function createStadiumBooking(
  store: BookingStore,
  request: {
    customer: { name: string; phone: string };
    /** The amount the screen showed. */
    shown?: number;
  } & (
    { matches: Match[] } | { slotId: string; startDate: string; days: number }
  ),
  now: Date,
): { ok: true; booking: StadiumBooking } | Failure {
  let matches: Match[];
  if ("matches" in request) {
    matches = sortMatches(request.matches);
  } else {
    const slot = findStadiumSlot(request.slotId);
    if (!slot) return fail("Choose a session.");
    matches = consecutiveMatches(slot.id, request.startDate, request.days);
  }
  const problem = matchesProblem(matches, now);
  if (problem) return fail(problem);
  if (matches.some((match) => matchTaken(store, match))) {
    return fail("One of those days has just been taken. Choose again.");
  }
  const booking: StadiumBooking = {
    reference: newReference(),
    customer: request.customer,
    createdAt: now.getTime(),
    matches,
    pricePerMatch: store.venue.rates.stadiumSession,
    kind: planKindFor(matches.length),
    thresholdHours: DEFAULT_THRESHOLD_HOURS,
    payments: [],
    refunds: [],
    reminders: {},
  };
  const amount = amountAtBooking(booking);
  if (request.shown !== undefined && request.shown !== amount) {
    return fail("The amount has changed. Check it and pay again.");
  }
  booking.payments.push({ at: now.getTime(), amount });
  store.stadium.bookings.set(booking.reference, booking);
  send(
    store,
    booking,
    "confirmation",
    `${STADIUM_NAME}: booking ${booking.reference} confirmed`,
    `Paid BDT ${amount.toLocaleString("en-US")} of BDT ${totalOf(booking).toLocaleString("en-US")}. Days: ${sortMatches(matches).map(mailTime).join("; ")}.`,
    now,
  );
  return { ok: true, booking };
}

/** The booking, if this mobile number owns it. */
export function ownBooking(
  store: BookingStore,
  reference: string,
  phone: string | undefined,
) {
  const booking = store.stadium.bookings.get(reference);
  return booking && phone && booking.customer.phone === phone
    ? booking
    : undefined;
}

export const stadiumFor = (store: BookingStore, phone: string) =>
  [...store.stadium.bookings.values()]
    .filter((b) => b.customer.phone === phone)
    .sort((a, b) => b.createdAt - a.createdAt);

/** Demo payment of the next unpaid instalment, in full. */
export function payNext(
  store: BookingStore,
  reference: string,
  phone: string | undefined,
  now: Date,
  shown?: number,
): { ok: true; booking: StadiumBooking } | Failure {
  const booking = ownBooking(store, reference, phone);
  if (!booking || booking.cancelledAt)
    return fail("That booking was not found.");
  const next = nextToPay(booking, now);
  if (!next) return fail("Nothing is left to pay.");
  if (shown !== undefined && shown !== next.remaining) {
    return fail("The amount has changed. Check it and pay again.");
  }
  booking.payments.push({ at: now.getTime(), amount: next.remaining });
  return { ok: true, booking };
}

function changeable(
  store: BookingStore,
  reference: string,
  phone: string | undefined,
  index: number,
  now: Date,
): { ok: true; booking: StadiumBooking; match: Match } | Failure {
  const booking = ownBooking(store, reference, phone);
  if (!booking || booking.cancelledAt)
    return fail("That booking was not found.");
  const match = sortMatches(booking.matches)[index];
  if (!match) return fail("That day was not found.");
  const block = changeBlock(match, now);
  if (block === "played") return fail("That day has already started.");
  if (block) {
    return fail(
      "A day cannot be cancelled or moved less than 48 hours before it.",
    );
  }
  return { ok: true, booking, match };
}

/** Moves one day to another date or session, up to 48 hours before it. */
export function rescheduleMatch(
  store: BookingStore,
  request: {
    reference: string;
    index: number;
    date: string;
    slotId: string;
  },
  phone: string | undefined,
  now: Date,
): { ok: true; booking: StadiumBooking } | Failure {
  const found = changeable(store, request.reference, phone, request.index, now);
  if (!found.ok) return found;
  const { booking, match } = found;
  const slot = findStadiumSlot(request.slotId);
  if (!slot) return fail("Choose a session.");
  const moved: Match = { date: request.date, slotId: slot.id };
  const sorted = sortMatches(booking.matches);
  const problem = matchesProblem([moved], now);
  if (problem) return fail(problem);
  const others = sorted.filter((_, i) => i !== request.index);
  if (others.some((other) => slotsClash(moved, other))) {
    return fail("That overlaps another day of this booking.");
  }
  if (matchTaken(store, moved, undefined)) {
    // Its own current slot may be taken by itself only when unchanged.
    if (!(moved.date === match.date && moved.slotId === match.slotId)) {
      return fail("That session is already booked.");
    }
  }
  booking.matches = sortMatches([...others, moved]);
  // Reminders restart for a moved schedule.
  booking.reminders = {};
  return { ok: true, booking };
}

/** Cancels one day. Money paid beyond the new total is recorded to give back. */
export function cancelMatch(
  store: BookingStore,
  request: { reference: string; index: number },
  phone: string | undefined,
  now: Date,
): { ok: true; booking: StadiumBooking; refund: number } | Failure {
  const found = changeable(store, request.reference, phone, request.index, now);
  if (!found.ok) return found;
  const { booking } = found;
  booking.matches = sortMatches(booking.matches).filter(
    (_, i) => i !== request.index,
  );
  booking.reminders = {};
  const refund = overpaid(booking);
  if (refund > 0) booking.refunds.push({ at: now.getTime(), amount: refund });
  if (booking.matches.length === 0) booking.cancelledAt = now.getTime();
  return { ok: true, booking, refund };
}

/** Admin: how many hours before a match its payment is due. */
export function setThreshold(
  store: BookingStore,
  reference: string,
  hours: number,
): { ok: true } | Failure {
  const booking = store.stadium.bookings.get(reference);
  if (!booking || booking.cancelledAt)
    return fail("That booking was not found.");
  if (
    !Number.isInteger(hours) ||
    hours < MIN_THRESHOLD_HOURS ||
    hours > MAX_THRESHOLD_HOURS
  ) {
    return fail(
      `Choose ${MIN_THRESHOLD_HOURS} to ${MAX_THRESHOLD_HOURS} hours.`,
    );
  }
  booking.thresholdHours = hours;
  booking.reminders = {};
  return { ok: true };
}

/**
 * Queues a reminder email for every overdue instalment that has gone 8 hours
 * without one. Run on a schedule in production; the prototype runs it when an
 * admin or customer opens a stadium page.
 */
export function runReminders(store: BookingStore, now: Date) {
  let queued = 0;
  for (const booking of activeStadium(store)) {
    for (const item of schedule(booking, now)) {
      if (!reminderOwed(item, booking.reminders[item.index], now)) continue;
      booking.reminders[item.index] = now.getTime();
      const left = item.amount - item.paid;
      send(
        store,
        booking,
        "reminder",
        `${STADIUM_NAME}: payment due for ${booking.reference}`,
        `${item.label}: pay BDT ${left.toLocaleString("en-US")} now. It was due ${booking.thresholdHours} hours before the match. We remind you every 8 hours until it is paid.`,
        now,
      );
      queued += 1;
    }
  }
  return queued;
}

export const summary = (booking: StadiumBooking) => ({
  total: totalOf(booking),
  paid: paidOf(booking),
});
