import { randomUUID } from "node:crypto";

import type { Booking, BookingStore, SlotRef } from "@/data/booking-store";
import { bookableSports, units, type BookableSportId } from "@/data/units";
import {
  bookableDates,
  chosenAddOns,
  HOLD_MINUTES,
  slotMinutes,
  slotStarts,
  startsAt,
  unitSlotMinutes,
  unitSlotStarts,
} from "@/features/booking/rules";
import {
  activeBookings,
  clash,
  findUnit,
  newReference,
  offSale,
  priceSnapshot,
  quote,
} from "@/features/booking/service";
import { addBlock } from "@/features/staff/admin";

const globalSeed = globalThis as typeof globalThis & {
  abgDemoSeeded?: WeakSet<BookingStore>;
};

function canUseSlot(store: BookingStore, slot: SlotRef, now: Date) {
  const unit = findUnit(slot.unitId);
  if (!unit) return false;
  if (offSale(store.venue, slot, unit)) return false;
  if (activeBookings(store).some((b) => clash(slot, unit, b))) return false;
  const activeHolds = [...store.holds.values()].filter(
    (h) => h.expiresAt > now.getTime(),
  );
  if (activeHolds.some((h) => clash(slot, unit, h))) return false;
  return true;
}

function pickSlot(
  store: BookingStore,
  _sport: BookableSportId,
  date: string,
  unitIds: string[],
  preferredStarts: number[],
  now: Date,
  futureOnly = false,
): SlotRef | undefined {
  for (const unitId of unitIds) {
    const unit = findUnit(unitId);
    if (!unit) continue;
    const allStarts = unitSlotStarts(unit);
    const duration = unitSlotMinutes(unit);
    const orderedStarts = [
      ...preferredStarts.filter((s) => allStarts.includes(s)),
      ...allStarts.filter((s) => !preferredStarts.includes(s)).reverse(),
    ];
    for (const start of orderedStarts) {
      if (futureOnly && startsAt(date, start + duration) <= now.getTime()) {
        continue;
      }
      const candidate = { unitId, date, start };
      if (canUseSlot(store, candidate, now)) return candidate;
    }
  }
  return undefined;
}

function insertBooking(
  store: BookingStore,
  slot: SlotRef,
  customer: { name: string; phone: string },
  options: {
    takenBy?: string;
    rackets?: number;
    addOns?: string[];
    promo?: string;
  } = {},
) {
  const extras = {
    rackets: options.rackets ?? 0,
    addOns: options.addOns ?? ([] as string[]),
    promo: options.promo,
  };
  const { total } = quote(store.venue, { ...slot, ...extras });
  const booking: Booking = {
    ...slot,
    ...extras,
    reference: newReference(),
    holdId: randomUUID(),
    visitorId: randomUUID(),
    total,
    pricing: priceSnapshot(store.venue),
    customer,
    takenBy: options.takenBy,
  };
  store.bookings.set(booking.reference, booking);
}

function insertHold(
  store: BookingStore,
  slot: SlotRef,
  minutesLeft: number,
  now: Date,
  customer: { name: string; phone: string },
  extras: { rackets?: number; addOns?: string[]; promo?: string } = {},
) {
  const id = randomUUID();
  const visitorId = randomUUID();
  store.customers.set(visitorId, customer);
  store.holds.set(id, {
    ...slot,
    rackets: extras.rackets ?? 0,
    addOns: extras.addOns ?? [],
    promo: extras.promo,
    id,
    visitorId,
    expiresAt: now.getTime() + minutesLeft * 60_000,
  });
}

/**
 * Seeds sample walk-in, online, paying hold, and block items on today and
 * tomorrow so the admin schedule displays every status mark out of the box.
 * Days 2..14 are left clean for automated browser tests.
 */
export function ensureDemoSchedule(store: BookingStore, now = new Date()) {
  const seeded = (globalSeed.abgDemoSeeded ??= new WeakSet<BookingStore>());
  if (seeded.has(store)) return;
  seeded.add(store);

  const [today, tomorrow] = bookableDates(now);

  const specs: {
    sport: BookableSportId;
    walkInName: string;
    walkInPhone: string;
    walkInMidName: string;
    walkInMidPhone: string;
    onlineName: string;
    onlinePhone: string;
    onlineMidName: string;
    onlineMidPhone: string;
    holdName: string;
    holdPhone: string;
    blockReason: string;
    midBlockReason: string;
    holdMinutes: number;
    addOn?: string;
    rackets?: number;
  }[] = [
    {
      sport: "futsal",
      walkInName: "Demo Squad A",
      walkInPhone: "01800000001",
      walkInMidName: "Midday Futsal 5",
      walkInMidPhone: "01800000013",
      onlineName: "Sample Club B",
      onlinePhone: "01800000002",
      onlineMidName: "Morning Strikers",
      onlineMidPhone: "01800000014",
      holdName: "Paying Guest A",
      holdPhone: "01800000015",
      blockReason: "Turf seam check",
      midBlockReason: "Goal net repair",
      holdMinutes: HOLD_MINUTES - 1,
      addOn: "futsal-ball",
    },
    {
      sport: "football",
      walkInName: "Walk-in Eleven",
      walkInPhone: "01800000003",
      walkInMidName: "Midday Rovers",
      walkInMidPhone: "01800000016",
      onlineName: "Online FC Demo",
      onlinePhone: "01800000004",
      onlineMidName: "City United Demo",
      onlineMidPhone: "01800000017",
      holdName: "Paying Team C",
      holdPhone: "01800000018",
      blockReason: "Floodlight alignment",
      midBlockReason: "Line repainting",
      holdMinutes: HOLD_MINUTES - 2,
      addOn: "football-bibs",
    },
    {
      sport: "padel",
      walkInName: "Walk-in Pair A",
      walkInPhone: "01800000005",
      walkInMidName: "Midday Padel Pair",
      walkInMidPhone: "01800000019",
      onlineName: "Online Pair B",
      onlinePhone: "01800000006",
      onlineMidName: "Doubles Demo C",
      onlineMidPhone: "01800000020",
      holdName: "Paying Padel Guest",
      holdPhone: "01800000023",
      blockReason: "Glass panel cleaning",
      midBlockReason: "Net post tightening",
      holdMinutes: HOLD_MINUTES - 1,
      addOn: "padel-balls",
      rackets: 2,
    },
    {
      sport: "badminton",
      walkInName: "Walk-in Guest 1",
      walkInPhone: "01800000007",
      walkInMidName: "Midday Shuttle Pair",
      walkInMidPhone: "01800000024",
      onlineName: "Online Guest 2",
      onlinePhone: "01800000008",
      onlineMidName: "Club Badminton A",
      onlineMidPhone: "01800000025",
      holdName: "Paying Player D",
      holdPhone: "01800000026",
      blockReason: "Net tension check",
      midBlockReason: "Court mat tape",
      holdMinutes: HOLD_MINUTES - 3,
      addOn: "badminton-rackets",
    },
    {
      sport: "basketball",
      walkInName: "Walk-in Five",
      walkInPhone: "01800000009",
      walkInMidName: "Midday Ballers",
      walkInMidPhone: "01800000027",
      onlineName: "Online Hoops",
      onlinePhone: "01800000010",
      onlineMidName: "Half Court Demo",
      onlineMidPhone: "01800000028",
      holdName: "Paying Squad E",
      holdPhone: "01800000029",
      blockReason: "Shot clock calibration",
      midBlockReason: "Hoop rim check",
      holdMinutes: HOLD_MINUTES - 2,
      addOn: "basketball-ball",
    },
    {
      sport: "squash",
      walkInName: "Walk-in Player A",
      walkInPhone: "01800000011",
      walkInMidName: "Midday Squash B",
      walkInMidPhone: "01800000030",
      onlineName: "Online Player B",
      onlinePhone: "01800000012",
      onlineMidName: "Singles Demo C",
      onlineMidPhone: "01800000031",
      holdName: "Paying Squash Guest",
      holdPhone: "01800000032",
      blockReason: "Floor polish",
      midBlockReason: "Wall mark clean",
      holdMinutes: HOLD_MINUTES - 1,
      addOn: "squash-rackets",
    },
    {
      sport: "swimming",
      walkInName: "Walk-in Swimmer A",
      walkInPhone: "01800000033",
      walkInMidName: "Midday Swim B",
      walkInMidPhone: "01800000034",
      onlineName: "Online Swimmer B",
      onlinePhone: "01800000035",
      onlineMidName: "Lap Demo C",
      onlineMidPhone: "01800000036",
      holdName: "Paying Pool Guest",
      holdPhone: "01800000037",
      blockReason: "Water treatment",
      midBlockReason: "Lane rope check",
      holdMinutes: HOLD_MINUTES - 2,
      addOn: "swimming-locker",
    },
    {
      sport: "cricket",
      walkInName: "Walk-in Squad C",
      walkInPhone: "01800000038",
      walkInMidName: "Midday Net B",
      walkInMidPhone: "01800000039",
      onlineName: "Online Batter D",
      onlinePhone: "01800000040",
      onlineMidName: "Practice Net C",
      onlineMidPhone: "01800000041",
      holdName: "Paying Cricket XI",
      holdPhone: "01800000042",
      blockReason: "Pitch rolling",
      midBlockReason: "Net mesh check",
      holdMinutes: HOLD_MINUTES - 1,
      addOn: "cricket-bowling-machine",
    },
  ];

  for (const spec of specs) {
    const sportUnits = units
      .filter((u) => u.sport === spec.sport)
      .map((u) => u.id);
    const starts = slotStarts(spec.sport);
    const midStarts = starts.slice(1, 5);
    const lateStarts = starts.slice(-4);
    const duration = slotMinutes(spec.sport);

    const rot = (offset: number) =>
      sportUnits.length > 1
        ? [
            ...sportUnits.slice(offset % sportUnits.length),
            ...sportUnits.slice(0, offset % sportUnits.length),
          ]
        : sportUnits;

    // Midday mix (visible immediately on the left side of the table)
    const walkInMid = pickSlot(
      store,
      spec.sport,
      today,
      rot(0),
      midStarts,
      now,
    );
    if (walkInMid) {
      const unit = findUnit(walkInMid.unitId);
      const validAddOns =
        spec.addOn && unit
          ? chosenAddOns(spec.sport, [spec.addOn], unit.area).map((a) => a.id)
          : [];
      insertBooking(
        store,
        walkInMid,
        { name: spec.walkInMidName, phone: spec.walkInMidPhone },
        {
          takenBy: "desk-2",
          rackets: spec.rackets,
          addOns: validAddOns,
        },
      );
    }

    const onlineMid = pickSlot(
      store,
      spec.sport,
      today,
      rot(1),
      midStarts,
      now,
    );
    if (onlineMid) {
      insertBooking(
        store,
        onlineMid,
        { name: spec.onlineMidName, phone: spec.onlineMidPhone },
        { promo: "ARENA10" },
      );
    }

    const holdMid = pickSlot(store, spec.sport, today, rot(2), midStarts, now);
    if (holdMid) {
      const unit = findUnit(holdMid.unitId);
      const validAddOns =
        spec.addOn && unit
          ? chosenAddOns(spec.sport, [spec.addOn], unit.area).map((a) => a.id)
          : [];
      insertHold(
        store,
        holdMid,
        spec.holdMinutes,
        now,
        { name: spec.holdName, phone: spec.holdPhone },
        {
          rackets: spec.rackets,
          addOns: validAddOns,
        },
      );
    }

    const blockMid = pickSlot(
      store,
      spec.sport,
      today,
      rot(3),
      midStarts,
      now,
      true,
    );
    if (blockMid) {
      addBlock(
        store,
        {
          sport: spec.sport,
          unitId: blockMid.unitId,
          date: blockMid.date,
          from: blockMid.start,
          to: blockMid.start + duration,
          reason: spec.midBlockReason,
        },
        now,
        "manager",
      );
    }

    // Evening / peak mix
    const walkInSlot = pickSlot(
      store,
      spec.sport,
      today,
      rot(0),
      lateStarts,
      now,
    );
    if (walkInSlot) {
      insertBooking(
        store,
        walkInSlot,
        { name: spec.walkInName, phone: spec.walkInPhone },
        { takenBy: "desk-1" },
      );
    }

    const onlineSlot = pickSlot(
      store,
      spec.sport,
      today,
      rot(1),
      lateStarts,
      now,
    );
    if (onlineSlot) {
      const unit = findUnit(onlineSlot.unitId);
      const validAddOns =
        spec.addOn && unit
          ? chosenAddOns(spec.sport, [spec.addOn], unit.area).map((a) => a.id)
          : [];
      insertBooking(
        store,
        onlineSlot,
        { name: spec.onlineName, phone: spec.onlinePhone },
        { addOns: validAddOns },
      );
    }

    const holdSlot = pickSlot(
      store,
      spec.sport,
      today,
      rot(2),
      lateStarts,
      now,
    );
    if (holdSlot) {
      insertHold(store, holdSlot, Math.max(2, spec.holdMinutes - 1), now, {
        name: spec.holdName,
        phone: spec.holdPhone,
      });
    }

    const blockSlot = pickSlot(
      store,
      spec.sport,
      today,
      rot(3),
      lateStarts,
      now,
      true,
    );
    if (blockSlot) {
      addBlock(
        store,
        {
          sport: spec.sport,
          unitId: blockSlot.unitId,
          date: blockSlot.date,
          from: blockSlot.start,
          to: blockSlot.start + duration,
          reason: spec.blockReason,
        },
        now,
        "manager",
      );
    }
  }

  // Also add visible statuses on tomorrow for all bookable sports.
  if (tomorrow) {
    for (const sport of bookableSports) {
      const sportUnits = units
        .filter((u) => u.sport === sport.id)
        .map((u) => u.id);
      const midStarts = slotStarts(sport.id).slice(2, 6);
      const duration = slotMinutes(sport.id);

      const wSlot = pickSlot(
        store,
        sport.id,
        tomorrow,
        sportUnits,
        midStarts,
        now,
      );
      if (wSlot) {
        insertBooking(
          store,
          wSlot,
          { name: "Tomorrow Walk-in", phone: "01800000041" },
          { takenBy: "desk-2" },
        );
      }
      const oSlot = pickSlot(
        store,
        sport.id,
        tomorrow,
        sportUnits.length > 1 ? [sportUnits[1], ...sportUnits] : sportUnits,
        midStarts,
        now,
      );
      if (oSlot) {
        insertBooking(store, oSlot, {
          name: "Tomorrow Online",
          phone: "01800000042",
        });
      }
      const hSlot = pickSlot(
        store,
        sport.id,
        tomorrow,
        sportUnits.length > 2 ? [sportUnits[2], ...sportUnits] : sportUnits,
        midStarts,
        now,
      );
      if (hSlot) {
        insertHold(store, hSlot, HOLD_MINUTES - 2, now, {
          name: "Tomorrow Paying",
          phone: "01800000043",
        });
      }
      const bSlot = pickSlot(
        store,
        sport.id,
        tomorrow,
        sportUnits.length > 3 ? [sportUnits[3], ...sportUnits] : sportUnits,
        midStarts,
        now,
      );
      if (bSlot) {
        addBlock(
          store,
          {
            sport: sport.id,
            unitId: bSlot.unitId,
            date: bSlot.date,
            from: bSlot.start,
            to: bSlot.start + duration,
            reason: "Scheduled upkeep",
          },
          now,
          "manager",
        );
      }
    }
  }
}
