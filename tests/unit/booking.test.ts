import { describe, expect, it } from "vitest";

import { createStore } from "@/data/booking-store";
import { units } from "@/data/units";
import {
  addDays,
  bookableDates,
  discountOn,
  isBookableTime,
  rescheduleBlock,
  slotPrice,
  startsAt,
  slotStarts,
  venueClock,
} from "@/features/booking/rules";
import { detailsSchema } from "@/features/booking/schemas";
import {
  availability,
  bookingsFor,
  confirmHold,
  confirmGroup,
  createHold,
  createHolds,
  getHold,
} from "@/features/booking/service";
import {
  endSession,
  requestCode,
  verifyCode,
} from "@/features/booking/sign-in";

/** A Wednesday, 12:00 in Dhaka. */
const now = new Date("2026-12-09T06:00:00Z");
const later = (minutes: number, ms = 0) =>
  new Date(now.getTime() + minutes * 60_000 + ms);
const unit = (id: string) => units.find((item) => item.id === id)!;
const emptyStore = () => createStore(() => false);
const customer = { name: "Test Player", phone: "01300000000" };

const slot = {
  unitId: "futsal-main-1",
  date: "2026-12-10",
  start: 17 * 60,
  rackets: 0,
};

describe("slots and dates", () => {
  it("runs fixed slots from 8:00 and ends by 23:00", () => {
    expect(slotStarts("futsal")).toEqual([
      480, 570, 660, 750, 840, 930, 1020, 1110, 1200, 1290,
    ]);
    expect(slotStarts("football")).toEqual([480, 630, 780, 930, 1080, 1230]);
    expect(slotStarts("squash")).toHaveLength(15);
    expect(slotStarts("squash").at(-1)).toBe(22 * 60);
  });

  it("uses the Dhaka date, not the server date", () => {
    expect(venueClock(new Date("2026-12-09T18:30:00Z"))).toEqual({
      date: "2026-12-10",
      minutes: 30,
    });
  });

  it("offers today and 14 days ahead", () => {
    const dates = bookableDates(now);
    expect(dates[0]).toBe("2026-12-09");
    expect(dates.at(-1)).toBe(addDays("2026-12-09", 14));
    expect(isBookableTime("2026-12-23", 480, now)).toBe(true);
    expect(isBookableTime("2026-12-24", 480, now)).toBe(false);
    expect(isBookableTime("2026-12-08", 1200, now)).toBe(false);
  });

  it("closes a slot at the moment it starts", () => {
    expect(isBookableTime("2026-12-09", 12 * 60, now)).toBe(false);
    expect(isBookableTime("2026-12-09", 12 * 60 + 1, now)).toBe(true);
  });
});

describe("prices", () => {
  it.each([
    ["basketball-full", "2026-12-09", 16, 4000],
    ["basketball-full", "2026-12-09", 17, 5000],
    ["basketball-full", "2026-12-11", 16, 5000],
    ["basketball-full", "2026-12-12", 17, 6000],
    ["basketball-half-a", "2026-12-09", 16, 2000],
    ["basketball-half-a", "2026-12-12", 17, 4000],
    ["basketball-full", "2026-12-13", 17, 5000],
  ])("%s on %s at %i:00 costs %i", (id, date, hour, price) => {
    expect(slotPrice(unit(id), date, hour * 60, createStore().venue)).toBe(
      price,
    );
  });

  it("charges the floodlit football price from 15:30", () => {
    const field = unit("football-1");
    expect(slotPrice(field, "2026-12-09", 13 * 60, createStore().venue)).toBe(
      20000,
    );
    expect(
      slotPrice(field, "2026-12-09", 15 * 60 + 30, createStore().venue),
    ).toBe(25000);
  });

  it("adds rackets to padel only", () => {
    const store = emptyStore();
    const padel = createHold(
      store,
      { ...slot, unitId: "padel-in-1", rackets: 2 },
      "a",
      now,
    );
    if (!padel.ok) throw new Error(padel.error);
    const paid = confirmHold(store, padel.hold.id, "a", customer, now);
    expect(paid.ok && paid.booking.total).toBe(8500);

    const futsal = createHold(store, { ...slot, rackets: 3 }, "b", now);
    expect(futsal.ok && futsal.hold.rackets).toBe(0);
  });
});

describe("holds and bookings", () => {
  it("keeps a held slot from others for exactly 10 minutes", () => {
    const store = emptyStore();
    expect(createHold(store, slot, "a", now).ok).toBe(true);
    expect(createHold(store, slot, "b", later(10, -1)).ok).toBe(false);
    expect(createHold(store, slot, "b", later(10)).ok).toBe(true);
  });

  it("refuses payment once the hold has run out", () => {
    const store = emptyStore();
    const held = createHold(store, slot, "a", now);
    if (!held.ok) throw new Error(held.error);
    const id = held.hold.id;
    expect(getHold(store, id, "a", later(10, -1))).toBeDefined();
    expect(confirmHold(store, id, "a", customer, later(10)).ok).toBe(false);
    expect(store.bookings.size).toBe(0);
  });

  it("hides a hold from anyone else", () => {
    const store = emptyStore();
    const held = createHold(store, slot, "a", now);
    if (!held.ok) throw new Error(held.error);
    expect(getHold(store, held.hold.id, "b", now)).toBeUndefined();
    expect(confirmHold(store, held.hold.id, "b", customer, now).ok).toBe(false);
  });

  it("gives a visitor one hold at a time", () => {
    const store = emptyStore();
    createHold(store, slot, "a", now);
    createHold(store, { ...slot, start: 1110 }, "a", now);
    expect(store.holds.size).toBe(1);
  });

  it("books once however many times pay is pressed", () => {
    const store = emptyStore();
    const held = createHold(store, slot, "a", now);
    if (!held.ok) throw new Error(held.error);
    const first = confirmHold(store, held.hold.id, "a", customer, now);
    const again = confirmHold(store, held.hold.id, "a", customer, now);
    expect(again).toEqual(first);
    expect(store.bookings.size).toBe(1);
    expect(createHold(store, slot, "b", now).ok).toBe(false);
  });

  it("blocks both basketball halves with the full court, and back", () => {
    const court = { ...slot, unitId: "basketball-full" };
    const half = { ...slot, unitId: "basketball-half-b" };

    const whole = emptyStore();
    createHold(whole, court, "a", now);
    expect(createHold(whole, half, "b", now).ok).toBe(false);

    const halved = emptyStore();
    createHold(halved, half, "a", now);
    expect(createHold(halved, court, "b", now).ok).toBe(false);
    expect(
      createHold(halved, { ...slot, unitId: "basketball-half-a" }, "c", now).ok,
    ).toBe(true);
  });

  it("rejects times that are not slots", () => {
    expect(
      createHold(emptyStore(), { ...slot, start: 1000 }, "a", now).ok,
    ).toBe(false);
  });

  it("shows another visitor's hold as taken", () => {
    const store = emptyStore();
    createHold(store, slot, "a", now);
    const taken = (visitor: string) =>
      availability(
        store,
        { sport: "futsal", date: slot.date },
        visitor,
        now,
      )[0].slots.find((item) => item.start === slot.start)!.taken;
    expect(taken("a")).toBe(false);
    expect(taken("b")).toBe(true);
  });
});

describe("demo sign-in", () => {
  it("moves the hold to a new visitor id", () => {
    const store = emptyStore();
    const held = createHold(store, slot, "a", now);
    if (!held.ok) throw new Error(held.error);
    const code = requestCode(store, "a", customer, now);
    const result = verifyCode(store, "a", code, now);
    if (!result.ok) throw new Error(result.error);
    expect(result.visitorId).not.toBe("a");
    expect(getHold(store, held.hold.id, result.visitorId, now)).toBeDefined();
    expect(store.customers.get(result.visitorId)).toEqual(customer);
  });

  it("stops after five wrong codes or five minutes", () => {
    const store = emptyStore();
    const code = requestCode(store, "a", customer, now);
    const wrong = code === "000000" ? "000001" : "000000";
    for (let i = 0; i < 5; i++) verifyCode(store, "a", wrong, now);
    expect(verifyCode(store, "a", code, now).ok).toBe(false);

    const fresh = requestCode(store, "a", customer, now);
    expect(verifyCode(store, "a", fresh, later(5)).ok).toBe(false);
  });

  it("accepts a Bangladeshi mobile number in common forms", () => {
    for (const phone of ["01300-000000", "+880 1300 000000"]) {
      expect(detailsSchema.parse({ name: "Test", phone }).phone).toBe(
        "01300000000",
      );
    }
    expect(
      detailsSchema.safeParse({ name: "Test", phone: "01200000000" }).success,
    ).toBe(false);
  });
});

describe("moving a booking", () => {
  /** A signed-in visitor with one paid booking. */
  function booked(first: Partial<typeof slot> = {}) {
    const store = emptyStore();
    store.customers.set("a", customer);
    const held = createHold(store, { ...slot, ...first }, "a", now);
    if (!held.ok) throw new Error(held.error);
    const paid = confirmHold(store, held.hold.id, "a", customer, now);
    if (!paid.ok) throw new Error(paid.error);
    return { store, booking: paid.booking };
  }

  function move(
    from: Partial<typeof slot>,
    to: Partial<typeof slot>,
    at = now,
  ) {
    const { store, booking } = booked(from);
    const held = createHold(
      store,
      { ...slot, ...from, ...to, rescheduleOf: booking.reference },
      "a",
      at,
    );
    return { store, booking, held };
  }

  it("is open until exactly 24 hours before the start", () => {
    const start = startsAt(slot.date, slot.start);
    const at = (ms: number) => new Date(start - 24 * 3_600_000 + ms);
    expect(rescheduleBlock(slot, at(0))).toBeNull();
    expect(rescheduleBlock(slot, at(1))).toBe("late");
    expect(move({}, { start: 1110 }, at(1)).held.ok).toBe(false);
  });

  it("refuses payment if the cutoff passes while the hold is open", () => {
    const cutoff = startsAt(slot.date, slot.start) - 24 * 3_600_000;
    const { store, booking, held } = move(
      {},
      { start: 1110 },
      new Date(cutoff - 60_000),
    );
    if (!held.ok) throw new Error(held.error);
    const result = confirmHold(
      store,
      held.hold.id,
      "a",
      customer,
      new Date(cutoff + 1),
    );
    expect(result.ok).toBe(false);
    expect(booking.start).toBe(slot.start);
  });

  it("moves once, keeping the reference and freeing the old time", () => {
    const { store, booking, held } = move({}, { start: 1110 });
    if (!held.ok) throw new Error(held.error);
    const result = confirmHold(store, held.hold.id, "a", customer, now);
    expect(result.ok && result.booking.reference).toBe(booking.reference);
    expect(store.bookings.size).toBe(1);
    expect(createHold(store, slot, "b", now).ok).toBe(true);

    const again = createHold(
      store,
      { ...slot, start: 1200, rescheduleOf: booking.reference },
      "a",
      now,
    );
    expect(again).toEqual({
      ok: false,
      error: "A booking can be moved only once.",
    });
  });

  it("charges only a rise in price and refunds nothing", () => {
    const outdoor = { unitId: "padel-out-1" };
    const indoor = { unitId: "padel-in-1" };

    const up = move(outdoor, indoor);
    if (!up.held.ok) throw new Error(up.held.error);
    confirmHold(up.store, up.held.hold.id, "a", customer, now);
    expect(up.booking.total).toBe(8000);

    const down = move(indoor, outdoor);
    if (!down.held.ok) throw new Error(down.held.error);
    confirmHold(down.store, down.held.hold.id, "a", customer, now);
    expect(down.booking.total).toBe(8000);
    expect(down.booking.unitId).toBe("padel-out-1");
  });

  it("stays within the sport and needs a different time", () => {
    expect(move({}, { unitId: "squash-1" }).held.ok).toBe(false);
    expect(move({}, {}).held.ok).toBe(false);
  });

  it("lets a half court booking grow into the full court", () => {
    const { held } = move(
      { unitId: "basketball-half-a" },
      { unitId: "basketball-full" },
    );
    expect(held.ok).toBe(true);
  });

  it("belongs to the mobile number that booked it", () => {
    const { store, booking } = booked();
    store.customers.set("b", { name: "Someone", phone: "01400000000" });
    const request = { ...slot, start: 1110, rescheduleOf: booking.reference };
    expect(createHold(store, request, "b", now).ok).toBe(false);
    expect(createHold(store, request, "stranger", now).ok).toBe(false);
    expect(bookingsFor(store, "01400000000")).toEqual([]);
    expect(bookingsFor(store, customer.phone)).toEqual([booking]);
  });

  it("is dropped, with the session, on sign out", () => {
    const { store, held } = move({}, { start: 1110 });
    if (!held.ok) throw new Error(held.error);
    const next = endSession(store, "a");
    expect(store.customers.has("a")).toBe(false);
    expect(store.customers.has(next)).toBe(false);
    expect(store.holds.size).toBe(0);
  });
});

describe("add-ons and promo codes", () => {
  const padel = { ...slot, unitId: "padel-in-1", rackets: 1 };

  function pay(request: Parameters<typeof createHold>[1]) {
    const store = emptyStore();
    store.customers.set("a", customer);
    const held = createHold(store, request, "a", now);
    if (!held.ok) throw new Error(held.error);
    const paid = confirmHold(store, held.hold.id, "a", customer, now);
    if (!paid.ok) throw new Error(paid.error);
    return { store, booking: paid.booking };
  }

  it("takes the promo off the court price, not the gear", () => {
    const { booking } = pay({
      ...padel,
      addOns: ["padel-balls", "padel-balls"],
      promo: " arena10 ",
    });
    // 8,000 court - 800 + 250 racket + 450 balls, balls counted once.
    expect(booking.total).toBe(7900);
    expect(booking.promo).toBe("ARENA10");
  });

  it("rounds a discount down to whole taka", () => {
    expect(discountOn(2005, 10)).toBe(200);
  });

  it("refuses unknown codes and another sport's add-ons", () => {
    const bad = (extra: object) =>
      createHold(emptyStore(), { ...padel, ...extra }, "a", now).ok;
    expect(bad({ promo: "FREE100" })).toBe(false);
    expect(bad({ promo: "constructor" })).toBe(false);
    expect(bad({ addOns: ["squash-balls"] })).toBe(false);
  });

  it("keeps add-ons and promo when moved, whatever is sent", () => {
    const { store, booking } = pay({
      ...padel,
      unitId: "padel-out-1",
      addOns: ["padel-balls"],
      promo: "ARENA10",
    });
    const held = createHold(
      store,
      { ...padel, addOns: [], rescheduleOf: booking.reference },
      "a",
      now,
    );
    if (!held.ok) throw new Error(held.error);
    confirmHold(store, held.hold.id, "a", customer, now);
    expect(booking.addOns).toEqual(["padel-balls"]);
    expect(booking.total).toBe(7900);
  });

  describe("swimming passes", () => {
    const pool = {
      unitId: "swimming-1",
      date: "2026-12-10",
      start: 10 * 60,
      rackets: 0,
    };

    it("prices kids, adults and family passes by quantity", () => {
      const { booking } = pay({
        ...pool,
        swimmers: { kids: 2, adults: 1, families: 1 },
      });
      // 2 x 500 + 800 + 2,000
      expect(booking.total).toBe(3800);
      expect(booking.swimmers).toEqual({ kids: 2, adults: 1, families: 1 });
    });

    it("needs at least one swimmer", () => {
      const store = emptyStore();
      for (const swimmers of [undefined, { kids: 0, adults: 0, families: 0 }]) {
        expect(createHold(store, { ...pool, swimmers }, "a", now).ok).toBe(
          false,
        );
      }
    });

    it("lets many bookings share one pool slot", () => {
      const store = emptyStore();
      const swimmers = { kids: 1, adults: 0, families: 0 };
      store.customers.set("a", customer);
      store.customers.set("b", customer);
      const first = createHold(store, { ...pool, swimmers }, "a", now);
      if (!first.ok) throw new Error(first.error);
      expect(confirmHold(store, first.hold.id, "a", customer, now).ok).toBe(
        true,
      );
      const second = createHold(store, { ...pool, swimmers }, "b", now);
      expect(second.ok).toBe(true);
    });
  });

  it("supports swimming and cricket bookings (including indoor bowling machine; the stadium has its own sessions)", () => {
    expect(slotStarts("swimming")).toHaveLength(15);
    expect(slotStarts("cricket")).toHaveLength(15);

    const swim = pay({
      unitId: "swimming-1",
      date: "2026-12-10",
      start: 10 * 60,
      rackets: 0,
      swimmers: { kids: 0, adults: 1, families: 0 },
      addOns: ["swimming-locker"],
    });
    expect(swim.booking.total).toBe(900);

    const indoorCricket = pay({
      unitId: "cricket-in-1",
      date: "2026-12-10",
      start: 16 * 60,
      rackets: 0,
      addOns: ["cricket-bowling-machine"],
    });
    expect(indoorCricket.booking.total).toBe(8000);

    // Bowling machine is only offered on indoor nets.
    const badOutdoor = createHold(
      indoorCricket.store,
      {
        unitId: "cricket-out-1",
        date: "2026-12-10",
        start: 16 * 60,
        rackets: 0,
        addOns: ["cricket-bowling-machine"],
      },
      "other",
      now,
    );
    expect(badOutdoor.ok).toBe(false);

    // The stadium is sold by the session, from 9:00 AM, not by the hour.
    const stadium = (start: number) =>
      createHold(
        emptyStore(),
        {
          unitId: "cricket-field-1",
          date: "2026-12-10",
          start,
          rackets: 0,
          addOns: [],
        },
        "other",
        now,
      );
    expect(stadium(9 * 60).ok).toBe(true);
    expect(stadium(8 * 60).ok).toBe(false);
  });
});

describe("several days in one checkout", () => {
  const items = ["2026-12-10", "2026-12-12", "2026-12-14"].map((date) => ({
    unitId: "futsal-main-1",
    date,
    start: 17 * 60,
    rackets: 0,
  }));

  it("holds every slot or none, and refuses slots that overlap", () => {
    const store = emptyStore();
    const held = createHolds(store, items, "a", now);
    expect(held.ok && held.holds).toHaveLength(3);
    expect(store.holds.size).toBe(3);
    const bad = createHolds(
      store,
      [...items.slice(0, 2), { ...items[0], start: 18 * 60 }],
      "b",
      now,
    );
    expect(bad.ok).toBe(false);
    // Another visitor cannot take a day that is held.
    const taken = createHolds(store, [items[1]], "b", now);
    expect(taken.ok).toBe(false);
    expect(store.holds.size).toBe(3);
  });

  it("refuses the whole order if one day is taken", () => {
    const store = emptyStore();
    expect(createHolds(store, [items[1]], "other", now).ok).toBe(true);
    const result = createHolds(store, items, "a", now);
    expect(result.ok).toBe(false);
    expect(
      [...store.holds.values()].every((h) => h.visitorId === "other"),
    ).toBe(true);
  });

  it("pays every day together and returns the same bookings twice", () => {
    const store = emptyStore();
    store.customers.set("a", customer);
    const held = createHolds(store, items, "a", now);
    if (!held.ok) throw new Error(held.error);
    const total = 3 * 5000;
    expect(
      confirmGroup(store, held.holds[0].id, "a", customer, now, total - 1).ok,
    ).toBe(false);
    expect(store.bookings.size).toBe(0);
    const paid = confirmGroup(
      store,
      held.holds[0].id,
      "a",
      customer,
      now,
      total,
    );
    if (!paid.ok) throw new Error(paid.error);
    expect(paid.bookings.map((b) => b.date)).toEqual(items.map((i) => i.date));
    expect(new Set(paid.bookings.map((b) => b.groupId)).size).toBe(1);
    expect(store.holds.size).toBe(0);
    const again = confirmGroup(
      store,
      held.holds[0].id,
      "a",
      customer,
      now,
      total,
    );
    expect(again.ok && again.bookings).toHaveLength(3);
    expect(store.bookings.size).toBe(3);
  });

  it("moves one day of a paid order on its own", () => {
    const store = emptyStore();
    store.customers.set("a", customer);
    const held = createHolds(store, items, "a", now);
    if (!held.ok) throw new Error(held.error);
    const paid = confirmGroup(store, held.holds[0].id, "a", customer, now);
    if (!paid.ok) throw new Error(paid.error);
    const move = createHold(
      store,
      {
        ...items[2],
        start: 18 * 60 + 30,
        rescheduleOf: paid.bookings[2].reference,
      },
      "a",
      now,
    );
    expect(move.ok).toBe(true);
  });
});

describe("several slots on one day", () => {
  it("holds two courts at once and two hours in a row, not two overlapping on one court", () => {
    const store = emptyStore();
    const base = { date: "2026-12-10", rackets: 0 };
    const ok = createHolds(
      store,
      [
        { ...base, unitId: "badminton-1", start: 17 * 60 },
        { ...base, unitId: "badminton-1", start: 18 * 60 },
        { ...base, unitId: "badminton-2", start: 17 * 60 },
      ],
      "a",
      now,
    );
    expect(ok.ok && ok.holds).toHaveLength(3);
    // Basketball: the full court overlaps its halves.
    const clashing = createHolds(
      emptyStore(),
      [
        { ...base, unitId: "basketball-full", start: 17 * 60 },
        { ...base, unitId: "basketball-half-a", start: 17 * 60 },
      ],
      "a",
      now,
    );
    expect(clashing.ok).toBe(false);
  });
});
