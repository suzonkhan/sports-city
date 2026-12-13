/**
 * Server-side snapshot builder for the 3D Live Venue view (/admin/venue).
 * Aggregates every bookable unit's full-day schedule, active bookings, holds,
 * blocks, and ball-boy assignments from the shared store.
 */
import { seedBallBoys, slotKey } from "@/data/ball-boys";
import type { BookingStore } from "@/data/booking-store";
import {
  bookableSports,
  units,
  type BookableSportId,
  type Unit,
} from "@/data/units";
import {
  bookableDates,
  isWeekend,
  unitSlotMinutes,
  venueClock,
} from "@/features/booking/rules";
import { activeBookings, findUnit } from "@/features/booking/service";
import {
  daySchedule,
  describeBlock,
  describeBooking,
  describeHold,
  type BlockView,
  type BookingView,
  type Cell,
  type HoldView,
} from "@/features/staff/service";

export type VenueUnitSchedule = {
  id: string;
  sport: BookableSportId;
  sportName: string;
  name: string;
  area?: Unit["area"];
  slotMinutes: number;
  cells: Cell[];
  /** Swimming pool slots can carry multiple concurrent bookings per hour. */
  poolBookingsByStart?: Record<number, BookingView[]>;
};

export type Venue3DSnapshot = {
  date: string;
  dates: string[];
  weekendDates: string[];
  isToday: boolean;
  serverNow: number;
  dhakaMinutes: number;
  racketRate: number;
  canManage: boolean;
  sports: { id: BookableSportId; name: string }[];
  units: VenueUnitSchedule[];
  bookings: Record<string, BookingView>;
  holds: Record<string, HoldView>;
  blocks: Record<string, BlockView>;
  ballBoys: { id: string; name: string }[];
  assignments: Record<string, string>;
};

export function buildVenue3DSnapshot(
  store: BookingStore,
  requestedDate: string | undefined,
  canManage: boolean,
  now: Date,
): Venue3DSnapshot {
  const dates = bookableDates(now);
  const date = dates.find((d) => d === requestedDate) ?? dates[0];
  const clock = venueClock(now);
  const isToday = date === clock.date;

  const scheduleByUnitId = new Map<string, Cell[]>();
  for (const sport of bookableSports) {
    for (const row of daySchedule(store, sport.id, date, now)) {
      scheduleByUnitId.set(row.id, row.cells);
    }
  }

  const allPoolBookings = activeBookings(store).filter(
    (b) => b.date === date && findUnit(b.unitId)?.sport === "swimming",
  );
  const poolBookingsByStart: Record<number, BookingView[]> = {};
  for (const booking of allPoolBookings) {
    const list = (poolBookingsByStart[booking.start] ??= []);
    list.push(describeBooking(store, booking));
  }

  const venueUnits: VenueUnitSchedule[] = units.map((unit) => {
    const sportMeta = bookableSports.find((s) => s.id === unit.sport)!;
    const cells = scheduleByUnitId.get(unit.id) ?? [];
    return {
      id: unit.id,
      sport: unit.sport,
      sportName: sportMeta.name,
      name: unit.name,
      area: unit.area,
      slotMinutes: unitSlotMinutes(unit),
      cells,
      ...(unit.sport === "swimming" ? { poolBookingsByStart } : {}),
    };
  });

  const allCells = venueUnits.flatMap((u) => u.cells);

  const bookings: Record<string, BookingView> = {};
  for (const cell of allCells) {
    if (cell.reference && !bookings[cell.reference]) {
      const b = store.bookings.get(cell.reference);
      if (b) bookings[cell.reference] = describeBooking(store, b);
    }
  }
  for (const list of Object.values(poolBookingsByStart)) {
    for (const view of list) {
      bookings[view.reference] = view;
    }
  }

  const holds: Record<string, HoldView> = {};
  for (const cell of allCells) {
    if (cell.holdId && !holds[cell.holdId]) {
      const h = store.holds.get(cell.holdId);
      if (h) holds[cell.holdId] = describeHold(store, h);
    }
  }

  const blocks: Record<string, BlockView> = {};
  for (const cell of allCells) {
    if (cell.blockId && !blocks[cell.blockId]) {
      const bl = store.venue.blocks.find((item) => item.id === cell.blockId);
      if (bl) blocks[cell.blockId] = describeBlock(store, bl);
    }
  }

  const ballBoys = (store.ballBoys?.length ? store.ballBoys : seedBallBoys)
    .filter((item) => item.active)
    .map(({ id, name }) => ({ id, name }));

  const assignments: Record<string, string> = {};
  for (const u of venueUnits) {
    for (const cell of u.cells) {
      const boyId = store.ballBoyAssignments?.get(
        slotKey({ unitId: u.id, date, start: cell.start }),
      );
      if (boyId) assignments[`${u.id}|${cell.start}`] = boyId;
    }
  }

  return {
    date,
    dates,
    weekendDates: dates.filter((d) => isWeekend(d, store.venue.holidays)),
    isToday,
    serverNow: now.getTime(),
    dhakaMinutes: clock.minutes,
    racketRate: store.venue.rates.racket,
    canManage,
    sports: bookableSports.map(({ id, name }) => ({ id, name })),
    units: venueUnits,
    bookings,
    holds,
    blocks,
    ballBoys,
    assignments,
  };
}
