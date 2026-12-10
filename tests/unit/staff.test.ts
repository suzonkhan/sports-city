import { describe, expect, it } from "vitest";

import { createStore } from "@/data/booking-store";
import {
  availability,
  bookingsFor,
  createHold,
} from "@/features/booking/service";
import { signInStaff, staffFor } from "@/features/staff/auth";
import { ensureDemoSchedule } from "@/features/staff/demo-seed";
import { walkInSchema } from "@/features/staff/schemas";
import {
  daySchedule,
  describeBlock,
  describeHold,
  findBookings,
  walkIn,
} from "@/features/staff/service";

/** A Wednesday, 12:00 in Dhaka. */
const now = new Date("2026-12-09T06:00:00Z");
const later = (minutes: number) => new Date(now.getTime() + minutes * 60_000);
const emptyStore = () => createStore(() => false);
const passcode = "unit-test-passcode";

const sale = {
  unitId: "futsal-main-1",
  date: "2026-12-09",
  start: 14 * 60,
  rackets: 0,
  addOns: [] as string[],
  name: "Walk In",
  phone: "01300000000",
};

describe("staff sign-in", () => {
  const attempt = (
    store = emptyStore(),
    value = passcode,
    expected: string | undefined = passcode,
    at = now,
  ) => signInStaff(store, { staffId: "desk-1", passcode: value }, expected, at);

  it("stays closed when no passcode is set or it is short", () => {
    expect(attempt(emptyStore(), "", "").ok).toBe(false);
    expect(attempt(emptyStore(), "short", "short").ok).toBe(false);
    expect(
      signInStaff(emptyStore(), { staffId: "desk-1", passcode }, undefined, now)
        .ok,
    ).toBe(false);
  });

  it("gives a session that ends after 12 hours", () => {
    const store = emptyStore();
    const result = attempt(store);
    if (!result.ok) throw new Error(result.error);
    expect(staffFor(store, result.token, later(719))?.role).toBe("front-desk");
    expect(staffFor(store, result.token, later(720))).toBeUndefined();
    expect(staffFor(store, "made-up", now)).toBeUndefined();
  });

  it("locks for five minutes after five wrong tries", () => {
    const store = emptyStore();
    for (let i = 0; i < 5; i++) attempt(store, "wrong-passcode");
    expect(attempt(store).ok).toBe(false);
    expect(attempt(store, passcode, passcode, later(5)).ok).toBe(true);
  });
});

describe("walk-in bookings", () => {
  it("records who took the cash and the price", () => {
    const store = emptyStore();
    const result = walkIn(
      store,
      { ...sale, unitId: "padel-in-1", start: 840, rackets: 2 },
      "desk-1",
      now,
    );
    if (!result.ok) throw new Error(result.error);
    expect(result.booking.takenBy).toBe("desk-1");
    expect(result.booking.total).toBe(8500);
    expect(bookingsFor(store, sale.phone)).toEqual([result.booking]);
  });

  it("sells a slot in progress but not a finished one", () => {
    // 11:00 to 12:30 is running at noon; 9:30 to 11:00 is over.
    expect(
      walkIn(emptyStore(), { ...sale, start: 660 }, "desk-1", now).ok,
    ).toBe(true);
    expect(
      walkIn(emptyStore(), { ...sale, start: 570 }, "desk-1", now).ok,
    ).toBe(false);
  });

  it("cannot take a slot held or booked online, and blocks it once sold", () => {
    const held = emptyStore();
    createHold(held, sale, "online-visitor", now);
    expect(walkIn(held, sale, "desk-1", now).ok).toBe(false);

    const sold = emptyStore();
    expect(walkIn(sold, sale, "desk-1", now).ok).toBe(true);
    expect(walkIn(sold, sale, "desk-2", now).ok).toBe(false);
    const online = availability(
      sold,
      { sport: "futsal", date: sale.date },
      "online-visitor",
      now,
    )[0];
    expect(online.slots.find((s) => s.start === sale.start)?.taken).toBe(true);
  });

  it("needs a name and a Bangladeshi mobile number", () => {
    expect(walkInSchema.safeParse(sale).success).toBe(true);
    expect(walkInSchema.safeParse({ ...sale, name: "" }).success).toBe(false);
    expect(walkInSchema.safeParse({ ...sale, phone: "123" }).success).toBe(
      false,
    );
  });
});

describe("schedule and lookup", () => {
  it("shows a full basketball booking on both halves", () => {
    const store = emptyStore();
    walkIn(store, { ...sale, unitId: "basketball-full" }, "desk-1", now);
    const rows = daySchedule(store, "basketball", sale.date, now);
    for (const row of rows) {
      expect(row.cells.find((c) => c.start === sale.start)?.state).toBe(
        "booked",
      );
    }
    expect(rows[0].cells[0]).toMatchObject({ state: "free", past: true });
  });

  it("finds by reference, part of a number or a name", () => {
    const store = emptyStore();
    const result = walkIn(store, sale, "desk-1", now);
    if (!result.ok) throw new Error(result.error);
    for (const query of [
      result.booking.reference.toLowerCase(),
      "01300-000",
      "walk",
    ]) {
      expect(findBookings(store, query)).toHaveLength(1);
    }
    expect(findBookings(store, "01")).toEqual([]);
    expect(findBookings(store, "nobody")).toEqual([]);
  });

  it("seeds walk-in, online, held with expiry, and blocked with id on today", () => {
    const store = emptyStore();
    ensureDemoSchedule(store, now);
    // Calling a second time is a no-op.
    ensureDemoSchedule(store, now);

    const rows = daySchedule(store, "futsal", sale.date, now);
    const cells = rows.flatMap((row) => row.cells);

    const booked = cells.filter((c) => c.state === "booked");
    expect(booked.length).toBeGreaterThanOrEqual(2);
    const walkIns = booked.filter(
      (c) => store.bookings.get(c.reference!)?.takenBy,
    );
    const onlines = booked.filter(
      (c) => !store.bookings.get(c.reference!)?.takenBy,
    );
    expect(walkIns.length).toBeGreaterThanOrEqual(1);
    expect(onlines.length).toBeGreaterThanOrEqual(1);

    const held = cells.find((c) => c.state === "held");
    expect(held?.holdId).toBeTruthy();
    expect(held?.holdExpiresAt).toBeGreaterThan(now.getTime());
    const holdView = describeHold(store, store.holds.get(held!.holdId!)!);
    expect(holdView.customerName).toBeTruthy();
    expect(holdView.total).toBeGreaterThan(0);

    const blocked = cells.find((c) => c.state === "blocked");
    expect(blocked?.blockId).toBeTruthy();
    expect(blocked?.reason).toBeTruthy();
    const blockObj = store.venue.blocks.find((b) => b.id === blocked!.blockId);
    const blockView = describeBlock(store, blockObj!);
    expect(blockView.byName).toBe("Manager");
    expect(blockView.byRole).toBe("Admin");
    expect(blockView.at).toBe(now.getTime());
  });
});
