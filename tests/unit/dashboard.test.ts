import { describe, expect, it } from "vitest";

import { createStore } from "@/data/booking-store";
import { buildDashboardSnapshot } from "@/features/admin/dashboard-data";
import { buildAdminNotifications } from "@/features/admin/notifications";
import { addBlock, cancelBooking, setUnitOpen } from "@/features/staff/admin";
import { walkIn } from "@/features/staff/service";

const now = new Date("2026-12-09T04:00:00Z");

describe("admin dashboard snapshot", () => {
  it("summarises revenue, bookings, occupancy, blocks and closures", () => {
    const store = createStore(() => false);
    const first = walkIn(
      store,
      {
        unitId: "squash-1",
        date: "2026-12-09",
        start: 11 * 60,
        rackets: 0,
        addOns: [],
        name: "Walk Customer",
        phone: "01600000001",
      },
      "desk-1",
      now,
    );
    const second = walkIn(
      store,
      {
        unitId: "futsal-main-1",
        date: "2026-12-09",
        start: 14 * 60,
        rackets: 0,
        addOns: [],
        name: "Cancel Customer",
        phone: "01600000002",
      },
      "desk-2",
      now,
    );
    if (!first.ok || !second.ok)
      throw new Error("Expected walk-ins to succeed");

    cancelBooking(
      store,
      { reference: second.booking.reference, reason: "Rain", refund: 1000 },
      "manager",
      now,
    );
    addBlock(
      store,
      {
        sport: "badminton",
        unitId: "badminton-1",
        date: "2026-12-10",
        from: 10 * 60,
        to: 12 * 60,
        reason: "Net repair",
      },
      now,
    );
    setUnitOpen(store, "squash-3", false, now);

    const snapshot = buildDashboardSnapshot(store, now);

    expect(snapshot.activeBookings).toBe(1);
    expect(snapshot.cancelledBookings).toBe(1);
    expect(snapshot.walkInCount).toBe(1);
    expect(snapshot.paidRevenue).toBe(7000);
    expect(snapshot.refunded).toBe(1000);
    expect(snapshot.netRevenue).toBe(6000);
    expect(snapshot.closedCourts).toBe(1);
    expect(snapshot.openCourts).toBe(snapshot.totalCourts - 1);
    expect(snapshot.activeBlocksCount).toBe(1);
    expect(snapshot.liveFilledToday).toBe(1);
    expect(snapshot.recentActivity).toHaveLength(2);
    expect(snapshot.bySportColumns).toHaveLength(8);
    expect(snapshot.daily7Columns).toHaveLength(7);
    expect(snapshot.daily14Columns).toHaveLength(14);
    expect(snapshot.peakHours).toHaveLength(15);

    const adminFeed = buildAdminNotifications(store, "admin", now);
    expect(adminFeed.some((n) => n.kind === "walk-in")).toBe(true);
    expect(adminFeed.some((n) => n.kind === "cancel")).toBe(true);
    expect(adminFeed.some((n) => n.kind === "block")).toBe(true);
    expect(adminFeed.some((n) => n.kind === "closure")).toBe(true);

    const deskFeed = buildAdminNotifications(store, "front-desk", now);
    expect(deskFeed.every((n) => !n.href.startsWith("/admin/closures"))).toBe(
      true,
    );
    expect(deskFeed.every((n) => !n.href.startsWith("/admin/reports"))).toBe(
      true,
    );
  });
});
