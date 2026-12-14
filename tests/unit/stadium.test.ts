import { describe, expect, it } from "vitest";

import { createStore } from "@/data/booking-store";
import {
  amountAtBooking,
  consecutiveMatches,
  matchesProblem,
  nextToPay,
  planKindFor,
  schedule,
  slotsClash,
  type Plan,
} from "@/features/stadium/policy";
import {
  cancelMatch,
  createStadiumBooking,
  payNext,
  rescheduleMatch,
  runReminders,
  setThreshold,
} from "@/features/stadium/service";

/** Wednesday 2026-12-09, 12:00 in Dhaka. */
const now = new Date("2026-12-09T06:00:00Z");
const customer = { name: "Test Player", phone: "01300000000" };
const P = 120_000;

const plan = (days: number, extra: Partial<Plan> = {}): Plan => ({
  matches: consecutiveMatches("morning", "2026-12-20", days),
  pricePerMatch: P,
  kind: planKindFor(days),
  thresholdHours: 48,
  createdAt: now.getTime(),
  payments: [],
  refunds: [],
  ...extra,
});

describe("stadium slots", () => {
  it("night and day-night overlap, morning does not", () => {
    const d = "2026-12-20";
    expect(
      slotsClash(
        { date: d, slotId: "night" },
        { date: d, slotId: "day-night" },
      ),
    ).toBe(true);
    expect(
      slotsClash({ date: d, slotId: "morning" }, { date: d, slotId: "night" }),
    ).toBe(false);
  });
});

describe("payment schedule", () => {
  it("takes 50% up front for under 4 days", () => {
    expect(planKindFor(3)).toBe("half");
    expect(amountAtBooking(plan(1))).toBe(60_000);
    expect(amountAtBooking(plan(3))).toBe(180_000);
    const [advance, balance] = schedule(plan(3), now);
    expect(balance.amount).toBe(180_000);
    // 48 hours before 9:00 on 20 Dec.
    expect(balance.dueAt).toBe(Date.parse("2026-12-18T09:00:00+06:00"));
    expect(advance.amount).toBe(180_000);
  });

  it("takes 2 days up front for 4 to 6 days, then one day at a time", () => {
    expect(planKindFor(4)).toBe("rolling");
    expect(amountAtBooking(plan(5))).toBe(2 * P);
    const items = schedule(plan(5), now);
    expect(items.map((i) => i.amount)).toEqual([2 * P, P, P, P]);
    // Day 3 is due 48 h before day 2 (21 Dec, 9:00).
    expect(items[1].dueAt).toBe(Date.parse("2026-12-19T09:00:00+06:00"));
    expect(items[2].dueAt).toBe(Date.parse("2026-12-20T09:00:00+06:00"));
  });

  it("folds deadlines already past at booking into the first payment", () => {
    const soon = plan(2, {
      matches: consecutiveMatches("morning", "2026-12-10", 2),
    });
    expect(amountAtBooking(soon)).toBe(2 * P);
  });

  it("uses an admin's threshold", () => {
    const [, balance] = schedule(plan(2, { thresholdHours: 72 }), now);
    expect(balance.dueAt).toBe(Date.parse("2026-12-17T09:00:00+06:00"));
  });

  it("applies money to the earliest instalment first", () => {
    const paid = plan(5, { payments: [{ at: 0, amount: 3 * P }] });
    const next = nextToPay(paid, now)!;
    expect(next.label).toBe("Day 4");
  });
});

describe("booking rules", () => {
  it("refuses more than 6 days and past sessions", () => {
    expect(
      matchesProblem(consecutiveMatches("morning", "2026-12-20", 7), now),
    ).toBeTruthy();
    expect(
      matchesProblem(consecutiveMatches("morning", "2026-12-09", 1), now),
    ).toBeTruthy();
    expect(
      matchesProblem(consecutiveMatches("morning", "2026-12-20", 3), now),
    ).toBeNull();
  });

  it("refuses a taken session, including an overlapping one", () => {
    const store = createStore();
    const book = (slotId: string) =>
      createStadiumBooking(
        store,
        { customer, slotId, startDate: "2026-12-20", days: 1 },
        now,
      );
    expect(book("night").ok).toBe(true);
    expect(book("day-night").ok).toBe(false);
    expect(book("morning").ok).toBe(true);
  });

  it("refuses a wrong shown amount", () => {
    const result = createStadiumBooking(
      createStore(),
      {
        customer,
        slotId: "morning",
        startDate: "2026-12-20",
        days: 1,
        shown: 1,
      },
      now,
    );
    expect(result.ok).toBe(false);
  });

  it("allows cancel and move 48 h before, not later", () => {
    const store = createStore();
    const made = createStadiumBooking(
      store,
      { customer, slotId: "morning", startDate: "2026-12-11", days: 1 },
      now,
    );
    if (!made.ok) throw new Error(made.error);
    const ref = made.booking.reference;
    // Starts 11 Dec 09:00; now is 9 Dec 12:00, so 45 h away.
    expect(
      cancelMatch(store, { reference: ref, index: 0 }, customer.phone, now).ok,
    ).toBe(false);
    const moved = rescheduleMatch(
      store,
      { reference: ref, index: 0, date: "2026-12-15", slotId: "night" },
      customer.phone,
      now,
    );
    expect(moved.ok).toBe(false);
    const early = new Date("2026-12-09T00:00:00Z"); // 06:00 Dhaka, 51 h away
    const ok = rescheduleMatch(
      store,
      { reference: ref, index: 0, date: "2026-12-15", slotId: "night" },
      customer.phone,
      early,
    );
    expect(ok.ok).toBe(true);
    const cancelled = cancelMatch(
      store,
      { reference: ref, index: 0 },
      customer.phone,
      early,
    );
    // Booked inside the 48 hour window, so the whole day was paid up front.
    expect(cancelled.ok && cancelled.refund).toBe(120_000);
    expect(store.stadium.bookings.get(ref)!.cancelledAt).toBeDefined();
  });

  it("keeps another customer out", () => {
    const store = createStore();
    const made = createStadiumBooking(
      store,
      { customer, slotId: "morning", startDate: "2026-12-20", days: 1 },
      now,
    );
    if (!made.ok) throw new Error(made.error);
    expect(
      cancelMatch(
        store,
        { reference: made.booking.reference, index: 0 },
        "01399999999",
        now,
      ).ok,
    ).toBe(false);
  });
});

describe("reminders", () => {
  it("emails every 8 hours once payment is overdue, then stops when paid", () => {
    const store = createStore();
    const made = createStadiumBooking(
      store,
      { customer, slotId: "morning", startDate: "2026-12-20", days: 3 },
      now,
    );
    if (!made.ok) throw new Error(made.error);
    const ref = made.booking.reference;
    // Before the deadline (18 Dec 09:00): nothing.
    expect(runReminders(store, new Date("2026-12-18T02:00:00Z"))).toBe(0);
    // After it.
    const t0 = new Date("2026-12-18T04:00:00Z");
    expect(runReminders(store, t0)).toBe(1);
    expect(runReminders(store, new Date(t0.getTime() + 7 * 3_600_000))).toBe(0);
    expect(runReminders(store, new Date(t0.getTime() + 8 * 3_600_000))).toBe(1);
    const reminders = store.stadium.outbox.filter((m) => m.kind === "reminder");
    expect(reminders).toHaveLength(2);
    // Pay, and reminders stop.
    expect(payNext(store, ref, customer.phone, t0).ok).toBe(true);
    expect(runReminders(store, new Date(t0.getTime() + 24 * 3_600_000))).toBe(
      0,
    );
  });

  it("restarts the 48 hour window when an admin changes the threshold", () => {
    const store = createStore();
    const made = createStadiumBooking(
      store,
      { customer, slotId: "morning", startDate: "2026-12-20", days: 2 },
      now,
    );
    if (!made.ok) throw new Error(made.error);
    const ref = made.booking.reference;
    expect(setThreshold(store, ref, 24).ok).toBe(true);
    expect(setThreshold(store, ref, 0).ok).toBe(false);
    // 24 h before 20 Dec 09:00 = 19 Dec 09:00; 18 Dec is still early.
    expect(runReminders(store, new Date("2026-12-18T10:00:00Z"))).toBe(0);
    expect(runReminders(store, new Date("2026-12-19T04:00:00Z"))).toBe(1);
  });
});

describe("stadium replaces the cricket field", () => {
  it("prices from the admin rate and sells the stadium by session", async () => {
    const { createHold, findUnit, isTaken } =
      await import("@/features/booking/service");
    const store = createStore(() => false);
    store.venue.rates.stadiumSession = 150_000;
    const made = createStadiumBooking(
      store,
      { customer, slotId: "morning", startDate: "2026-12-20", days: 1 },
      now,
    );
    if (!made.ok) throw new Error(made.error);
    expect(made.booking.pricePerMatch).toBe(150_000);
    const slot = {
      unitId: "cricket-field-1",
      date: "2026-12-20",
      start: 9 * 60,
    };
    expect(findUnit(slot.unitId)!.name).toBe("Anvir Cricket Stadium");
    expect(isTaken(store, slot, "v", now)).toBe(true);
    expect(isTaken(store, { ...slot, date: "2026-12-21" }, "v", now)).toBe(
      false,
    );
    // Another session that day stays free; a held one blocks other visitors,
    // and the overlapping Day-night session with it.
    const night = { ...slot, start: 17 * 60 };
    expect(isTaken(store, night, "v", now)).toBe(false);
    const hold = createHold(
      store,
      { ...night, rackets: 0, addOns: [] },
      "a",
      now,
    );
    expect(hold.ok).toBe(true);
    expect(isTaken(store, night, "b", now)).toBe(true);
    expect(isTaken(store, { ...slot, start: 21 * 60 }, "b", now)).toBe(true);
    expect(isTaken(store, night, "a", now)).toBe(false);
  });
});

describe("several sessions on one day", () => {
  it("books morning and night together, not night and day-night", () => {
    const store = createStore();
    const day = "2026-12-20";
    const ok = createStadiumBooking(
      store,
      {
        customer,
        matches: [
          { date: day, slotId: "morning" },
          { date: day, slotId: "night" },
        ],
      },
      now,
    );
    expect(ok.ok).toBe(true);
    const bad = createStadiumBooking(
      store,
      {
        customer,
        matches: [
          { date: "2026-12-21", slotId: "night" },
          { date: "2026-12-21", slotId: "day-night" },
        ],
      },
      now,
    );
    expect(bad.ok).toBe(false);
  });
});
