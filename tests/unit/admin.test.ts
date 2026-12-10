import { describe, expect, it } from "vitest";

import { createStore } from "@/data/booking-store";
import {
  availability,
  confirmHold,
  createHold,
  movable,
  quote,
} from "@/features/booking/service";
import {
  addBlock,
  addHoliday,
  addStaff,
  assignBallBoy,
  adminMove,
  cancelBooking,
  removeBlock,
  removeHoliday,
  report,
  setRates,
  setStaffActive,
  setUnitOpen,
} from "@/features/staff/admin";
import { signInStaff, staffFor } from "@/features/staff/auth";
import { daySchedule, walkIn } from "@/features/staff/service";

/** Wednesday 9 December 2026, 10:00 in Dhaka. */
const now = new Date("2026-12-09T04:00:00Z");
const day = "2026-12-12";
const hour = 60;

const store = () => createStore(() => false);
const customer = { name: "Sample Customer", phone: "01600000001" };
const slot = { unitId: "squash-1", date: day, start: 10 * hour };

function sell(s: ReturnType<typeof store>, change = {}) {
  const result = walkIn(
    s,
    { ...slot, rackets: 0, ...customer, ...change },
    "desk-1",
    now,
  );
  if (!result.ok) throw new Error(result.error);
  return result.booking;
}

const block = {
  sport: "squash" as const,
  unitId: "squash-1",
  date: day,
  from: 10 * hour,
  to: 12 * hour,
  reason: "Floor repair",
};

const cells = (s: ReturnType<typeof store>, sport = "squash" as const) =>
  daySchedule(s, sport, day, now)[0].cells;

describe("blocked times", () => {
  it("take the slots off sale, from the first to the last that overlap", () => {
    const s = store();
    expect(addBlock(s, block, now)).toEqual({ ok: true });
    const states = cells(s).map((cell) => [cell.start / hour, cell.state]);
    expect(states.slice(1, 5)).toEqual([
      [9, "free"],
      [10, "blocked"],
      [11, "blocked"],
      [12, "free"],
    ]);
    expect(createHold(s, { ...slot, rackets: 0 }, "v", now).ok).toBe(false);
    expect(
      walkIn(s, { ...slot, rackets: 0, ...customer }, "desk-1", now).ok,
    ).toBe(false);
  });

  it("are refused over a booking, a hold or another block", () => {
    const booked = store();
    const booking = sell(booked);
    expect(addBlock(booked, block, now)).toMatchObject({
      error: expect.stringContaining(booking.reference),
    });

    const held = store();
    createHold(held, { ...slot, rackets: 0 }, "v", now);
    expect(addBlock(held, block, now).ok).toBe(false);

    const blocked = store();
    addBlock(blocked, block, now);
    expect(addBlock(blocked, { ...block, from: 11 * hour }, now).ok).toBe(
      false,
    );
  });

  it("cover every court when none is named, and can be removed", () => {
    const s = store();
    addBlock(s, { ...block, unitId: undefined }, now);
    const rows = daySchedule(s, "squash", day, now);
    expect(rows.map((row) => row.cells[2].state)).toEqual([
      "blocked",
      "blocked",
      "blocked",
    ]);
    removeBlock(s, s.venue.blocks[0].id);
    expect(cells(s)[2].state).toBe("free");
  });

  it("need a sensible future time", () => {
    const s = store();
    expect(addBlock(s, { ...block, to: block.from }, now).ok).toBe(false);
    expect(addBlock(s, { ...block, from: 7 * hour }, now).ok).toBe(false);
    expect(addBlock(s, { ...block, date: "2026-12-08" }, now).ok).toBe(false);
  });
});

describe("closed courts", () => {
  it("are hidden from customers and come back when reopened", () => {
    const s = store();
    const names = () =>
      availability(s, { sport: "squash", date: day }, "v", now).map(
        (offer) => offer.id,
      );
    setUnitOpen(s, "squash-1", false, now);
    expect(names()).toEqual(["squash-2", "squash-3"]);
    expect(cells(s)[0]).toMatchObject({
      state: "blocked",
      reason: "Court closed",
    });
    setUnitOpen(s, "squash-1", true, now);
    expect(names()).toHaveLength(3);
  });

  it("close the floor, so half a basketball court closes the full one", () => {
    const s = store();
    setUnitOpen(s, "basketball-half-a", false, now);
    expect(
      availability(s, { sport: "basketball", date: day }, "v", now).map(
        (offer) => offer.id,
      ),
    ).toEqual(["basketball-half-b"]);
  });

  it("cannot be closed with a booking still to be played", () => {
    const s = store();
    sell(s);
    expect(setUnitOpen(s, "squash-1", false, now).ok).toBe(false);
  });
});

describe("cancelling", () => {
  const cancel = (s: ReturnType<typeof store>, reference: string, refund = 0) =>
    cancelBooking(s, { reference, reason: "Rain", refund }, "manager", now);

  it("frees the slot and keeps the record", () => {
    const s = store();
    const booking = sell(s);
    expect(cancel(s, booking.reference, 500)).toEqual({ ok: true });
    expect(cells(s)[2].state).toBe("free");
    expect(booking.cancelled).toMatchObject({ refund: 500, by: "manager" });
    expect(cancel(s, booking.reference).ok).toBe(false);
    expect(movable(s, booking.reference, customer.phone, now).ok).toBe(false);
  });

  it("refunds from nothing up to what was paid", () => {
    const s = store();
    const { reference } = sell(s);
    for (const refund of [-1, 2001, 10.5]) {
      expect(cancel(s, reference, refund).ok).toBe(false);
    }
    expect(cancel(s, reference, 2000).ok).toBe(true);
  });

  it("shows in the report as paid less refunds", () => {
    const s = store();
    cancel(s, sell(s).reference, 500);
    sell(s, { start: 11 * hour });
    expect(report(s, day, day).all).toMatchObject({
      bookings: 1,
      cancelled: 1,
      paid: 4000,
      refunded: 500,
      net: 3500,
    });
    expect(report(s, day, day).byStaff[0]).toMatchObject({
      label: "Front desk 1",
    });
    expect(report(s, "2026-12-13", "2026-12-20").all.paid).toBe(0);
  });
});

describe("moving a booking as admin", () => {
  it("changes the time only, and not onto a taken or other sport slot", () => {
    const s = store();
    const booking = sell(s);
    sell(s, { start: 11 * hour });
    const to = (change: object) =>
      adminMove(s, { ...slot, reference: booking.reference, ...change }, now);
    expect(to({ start: 11 * hour }).ok).toBe(false);
    expect(to({ unitId: "badminton-1" }).ok).toBe(false);
    expect(to({ start: 12 * hour })).toEqual({ ok: true });
    expect(booking).toMatchObject({ start: 12 * hour, total: 2000 });
    expect(booking.rescheduled).toBeUndefined();
  });
});

describe("prices and holidays", () => {
  const full = {
    unitId: "basketball-full",
    date: "2026-12-14",
    start: 10 * hour,
    rackets: 0,
    addOns: [],
  };

  it("charge a listed holiday as a weekend", () => {
    const s = store();
    expect(quote(s.venue, full).total).toBe(4000);
    addHoliday(s, full.date, now);
    expect(quote(s.venue, full).total).toBe(5000);
    removeHoliday(s, full.date);
    expect(quote(s.venue, full).total).toBe(4000);
    expect(addHoliday(s, "2026-12-08", now).ok).toBe(false);
  });

  it("leave paid bookings alone and stop a payment at the old price", () => {
    const s = store();
    const paid = sell(s);
    const hold = createHold(
      s,
      { ...slot, start: 12 * hour, rackets: 0 },
      "v",
      now,
    );
    if (!hold.ok) throw new Error(hold.error);
    setRates(s, { ...s.venue.rates, squash: 2500 });
    expect(quote(paid.pricing, paid).total).toBe(2000);
    const stale = confirmHold(s, hold.hold.id, "v", customer, now, 2000);
    expect(stale.ok).toBe(false);
    const fresh = confirmHold(s, hold.hold.id, "v", customer, now, 2500);
    expect(fresh).toMatchObject({ booking: { total: 2500 } });
  });
});

describe("staff accounts", () => {
  const passcode = "unit-test-passcode";
  const signIn = (s: ReturnType<typeof store>, staffId: string) =>
    signInStaff(s, { staffId, passcode }, passcode, now);

  it("adds an account under a new name only", () => {
    const s = store();
    expect(addStaff(s, { name: "Front desk 3", role: "front-desk" }).ok).toBe(
      true,
    );
    expect(addStaff(s, { name: "manager", role: "admin" }).ok).toBe(false);
  });

  it("switching off ends the session and refuses sign-in", () => {
    const s = store();
    const session = signIn(s, "desk-1");
    if (!session.ok) throw new Error(session.error);
    setStaffActive(s, "desk-1", false, "manager");
    expect(staffFor(s, session.token, now)).toBeUndefined();
    expect(signIn(s, "desk-1").ok).toBe(false);
  });

  it("will not switch off the account doing it", () => {
    const s = store();
    expect(setStaffActive(s, "manager", false, "manager").ok).toBe(false);
  });
});

describe("ball boys", () => {
  const assign = (s: ReturnType<typeof store>, unitId: string, boy: string) =>
    assignBallBoy(s, { ...slot, unitId, ballBoyId: boy }, now);

  it("staff a booked slot and can be taken off again", () => {
    const s = store();
    expect(assign(s, "squash-1", "bb-1")).toEqual({
      ok: false,
      error: "Only a booked slot needs a ball boy.",
    });
    sell(s);
    expect(assign(s, "squash-1", "bb-1")).toEqual({ ok: true });
    expect(s.ballBoyAssignments.size).toBe(1);
    expect(assign(s, "squash-1", "")).toEqual({ ok: true });
    expect(s.ballBoyAssignments.size).toBe(0);
  });

  it("refuse an unknown ball boy and one already busy at that time", () => {
    const s = store();
    sell(s);
    sell(s, { unitId: "squash-2" });
    expect(assign(s, "squash-1", "nobody").ok).toBe(false);
    expect(assign(s, "squash-1", "bb-1")).toEqual({ ok: true });
    const clash = assign(s, "squash-2", "bb-1");
    expect(clash.ok).toBe(false);
    expect(assign(s, "squash-2", "bb-2")).toEqual({ ok: true });
  });

  it("refuse a slot that has finished", () => {
    const s = store();
    const result = assignBallBoy(
      s,
      {
        unitId: "squash-1",
        date: "2026-12-09",
        start: 8 * hour,
        ballBoyId: "bb-1",
      },
      now,
    );
    expect(result).toEqual({ ok: false, error: "That time has passed." });
  });
});
