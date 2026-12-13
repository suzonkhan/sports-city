import { describe, expect, it } from "vitest";

import { createStore } from "@/data/booking-store";
import { units } from "@/data/units";
import {
  resolveUnitAtMinute,
  searchDayBookings,
} from "@/features/admin/venue-3d-helpers";
import { buildVenue3DSnapshot } from "@/features/admin/venue-data";
import { createHold } from "@/features/booking/service";
import { addBlock } from "@/features/staff/admin";
import { walkIn } from "@/features/staff/service";

// 2026-12-09T04:00:00Z = 10:00 AM Asia/Dhaka on 2026-12-09
const now = new Date("2026-12-09T04:00:00Z");

describe("3D venue snapshot and status resolution", () => {
  it("resolves booked, playing, ending, paying, blocked, swimming and basketball statuses", () => {
    const store = createStore(() => false);

    // 1. Walk-in on Squash 1 at 10:00 AM (active at 10:55 AM -> ending soon!)
    const squashWalkIn = walkIn(
      store,
      {
        unitId: "squash-1",
        date: "2026-12-09",
        start: 10 * 60,
        rackets: 0,
        addOns: [],
        name: "Demo Player",
        phone: "01600000001",
      },
      "desk-1",
      now,
    );
    if (!squashWalkIn.ok) throw new Error("Expected squash walk-in");

    // 2. Walk-in on Basketball Half A at 11:00 AM (Half B stays free)
    const halfA = walkIn(
      store,
      {
        unitId: "basketball-half-a",
        date: "2026-12-09",
        start: 11 * 60,
        rackets: 0,
        addOns: [],
        name: "Half Court Squad",
        phone: "01600000002",
      },
      "desk-1",
      now,
    );
    if (!halfA.ok) throw new Error("Expected half-court walk-in");

    // 3. Swimming pool shared pass at 11:00 AM
    const swim = walkIn(
      store,
      {
        unitId: "swimming-1",
        date: "2026-12-09",
        start: 11 * 60,
        rackets: 0,
        addOns: [],
        name: "Pool Guest",
        phone: "01600000003",
      },
      "desk-2",
      now,
    );
    if (!swim.ok) throw new Error("Expected swimming walk-in");

    // 4. Online hold on Padel Indoor 1 at 11:00 AM
    const hold = createHold(
      store,
      {
        unitId: "padel-in-1",
        date: "2026-12-09",
        start: 11 * 60,
        rackets: 0,
        addOns: [],
      },
      "visitor-demo",
      now,
    );
    if (!hold.ok) throw new Error("Expected padel hold");

    // 5. Block on Futsal Main 1 at 11:00 AM
    const block = addBlock(
      store,
      {
        sport: "futsal",
        unitId: "futsal-main-1",
        date: "2026-12-09",
        from: 11 * 60,
        to: 12 * 60 + 30,
        reason: "Turf check",
      },
      now,
      "manager",
    );
    if (!block.ok) throw new Error("Expected futsal block");

    const snapshot = buildVenue3DSnapshot(store, "2026-12-09", true, now);
    expect(snapshot.units).toHaveLength(units.length);
    expect(snapshot.isToday).toBe(true);

    const byId = new Map(snapshot.units.map((u) => [u.id, u]));

    // At 10:55 AM (live): Squash 1 ends in 5 min -> "ending"
    const squashAt1055 = resolveUnitAtMinute(
      byId.get("squash-1")!,
      10 * 60 + 55,
      {
        isToday: true,
        isLive: true,
        nowMs: now.getTime(),
        bookings: snapshot.bookings,
        holds: snapshot.holds,
      },
    );
    expect(squashAt1055.visual).toBe("ending");
    expect(squashAt1055.minutesLeft).toBe(5);

    // At 10:20 AM (live): Squash 1 has 40 min left -> "playing"
    const squashAt1020 = resolveUnitAtMinute(
      byId.get("squash-1")!,
      10 * 60 + 20,
      {
        isToday: true,
        isLive: true,
        nowMs: now.getTime(),
        bookings: snapshot.bookings,
        holds: snapshot.holds,
      },
    );
    expect(squashAt1020.visual).toBe("playing");

    // At 11:15 AM (non-live inspection): Half A is booked, Half B is free
    const bHalfA = resolveUnitAtMinute(
      byId.get("basketball-half-a")!,
      11 * 60 + 15,
      {
        isToday: true,
        isLive: false,
        nowMs: now.getTime(),
        bookings: snapshot.bookings,
        holds: snapshot.holds,
      },
    );
    const bHalfB = resolveUnitAtMinute(
      byId.get("basketball-half-b")!,
      11 * 60 + 15,
      {
        isToday: true,
        isLive: false,
        nowMs: now.getTime(),
        bookings: snapshot.bookings,
        holds: snapshot.holds,
      },
    );
    expect(bHalfA.visual).toBe("booked");
    expect(bHalfB.visual).toBe("free");

    // Swimming pool reports 1 active booking at 11:15 AM
    const poolAt1115 = resolveUnitAtMinute(
      byId.get("swimming-1")!,
      11 * 60 + 15,
      {
        isToday: true,
        isLive: false,
        nowMs: now.getTime(),
        bookings: snapshot.bookings,
        holds: snapshot.holds,
      },
    );
    expect(poolAt1115.visual).toBe("booked");
    expect(poolAt1115.poolBookings).toHaveLength(1);

    // Padel hold & Futsal block
    const padelAt1115 = resolveUnitAtMinute(
      byId.get("padel-in-1")!,
      11 * 60 + 15,
      {
        isToday: true,
        isLive: false,
        nowMs: now.getTime(),
        bookings: snapshot.bookings,
        holds: snapshot.holds,
      },
    );
    expect(padelAt1115.visual).toBe("paying");

    const futsalAt1115 = resolveUnitAtMinute(
      byId.get("futsal-main-1")!,
      11 * 60 + 15,
      {
        isToday: true,
        isLive: false,
        nowMs: now.getTime(),
        bookings: snapshot.bookings,
        holds: snapshot.holds,
      },
    );
    expect(futsalAt1115.visual).toBe("blocked");

    // Search finds bookings by mobile or name
    const hits = searchDayBookings(
      snapshot.bookings,
      snapshot.units,
      "01600000001",
    );
    expect(hits).toHaveLength(1);
    expect(hits[0].booking.reference).toBe(squashWalkIn.booking.reference);
  });
});
