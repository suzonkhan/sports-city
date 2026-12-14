import type { BookableSportId } from "@/data/units";
import { CLOSES, OPENS, formatTime } from "@/features/booking/rules";
import type { VenueUnitSchedule } from "@/features/admin/venue-data";
import type { BookingView, Cell, HoldView } from "@/features/staff/service";

export type VenueVisualStatus =
  "free" | "booked" | "playing" | "ending" | "paying" | "blocked" | "closed";

export type ResolvedCourtStatus = {
  visual: VenueVisualStatus;
  /** Matches the core 4 schedule states for filtering. */
  baseState: Cell["state"] | "closed";
  cell?: Cell;
  booking?: BookingView;
  hold?: HoldView;
  /** Remaining minutes when live & currently in play (or hold minutes). */
  minutesLeft?: number;
  /** Swimming pool concurrent bookings in this slot. */
  poolBookings?: BookingView[];
  /** Primary short caption rendered on the 3D court tile. */
  caption: string;
  /** Secondary short caption (e.g. "8 min left" or "2 bookings"). */
  subCaption?: string;
};

export const STATUS_META: Record<
  VenueVisualStatus,
  {
    label: string;
    tileClass: string;
    dotClass: string;
    ringClass: string;
  }
> = {
  free: {
    label: "Free",
    tileClass: "bg-venue-free text-venue-ink border-venue-ink/25",
    dotClass: "bg-venue-free",
    ringClass: "ring-venue-free",
  },
  booked: {
    label: "Booked",
    tileClass: "bg-venue-booked text-venue-ink border-venue-ink/25",
    dotClass: "bg-venue-booked",
    ringClass: "ring-venue-booked",
  },
  playing: {
    label: "Playing now",
    tileClass: "bg-venue-playing text-venue-ink border-venue-ink/30",
    dotClass: "bg-venue-playing",
    ringClass: "ring-venue-playing",
  },
  ending: {
    label: "Ending soon",
    tileClass: "bg-venue-ending text-venue-ink border-venue-ink/50",
    dotClass: "bg-venue-ending",
    ringClass: "ring-venue-ending",
  },
  paying: {
    label: "Paying hold",
    tileClass: "bg-venue-paying text-venue-ink border-venue-ink/30",
    dotClass: "bg-venue-paying",
    ringClass: "ring-venue-paying",
  },
  blocked: {
    label: "Blocked",
    tileClass: "bg-venue-blocked text-venue-ink border-venue-ink/30",
    dotClass: "bg-venue-blocked",
    ringClass: "ring-venue-blocked",
  },
  closed: {
    label: "Closed hours",
    tileClass: "bg-venue-closed text-venue-ink border-venue-ink/20",
    dotClass: "bg-venue-closed",
    ringClass: "ring-venue-closed",
  },
};

export function clampVenueMinute(minute: number): number {
  if (minute < OPENS) return OPENS;
  if (minute >= CLOSES) return CLOSES - 1;
  return minute;
}

export function formatMinutesInput(minute: number): string {
  const clamped = clampVenueMinute(minute);
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function parseTimeInput(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return clampVenueMinute(h * 60 + m);
}

export function cellAtMinute(
  cells: Cell[],
  slotMinutes: number,
  minute: number,
): Cell | undefined {
  return cells.find((c) => minute >= c.start && minute < c.start + slotMinutes);
}

function firstWord(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

export function resolveUnitAtMinute(
  unit: VenueUnitSchedule,
  minute: number,
  options: {
    isToday: boolean;
    isLive: boolean;
    nowMs: number;
    bookings: Record<string, BookingView>;
    holds: Record<string, HoldView>;
  },
): ResolvedCourtStatus {
  const cell = cellAtMinute(unit.cells, unit.slotMinutes, minute);
  if (!cell) {
    return {
      visual: "closed",
      baseState: "closed",
      caption: "Closed",
      subCaption: formatTime(minute),
    };
  }

  const booking = cell.reference ? options.bookings[cell.reference] : undefined;
  const hold = cell.holdId ? options.holds[cell.holdId] : undefined;
  const poolBookings =
    unit.sport === "swimming"
      ? (unit.poolBookingsByStart?.[cell.start] ?? [])
      : undefined;

  if (cell.state === "blocked") {
    return {
      visual: "blocked",
      baseState: "blocked",
      cell,
      caption: cell.reason === "Court closed" ? "Closed" : "Blocked",
      subCaption:
        cell.reason && cell.reason !== "Court closed" ? cell.reason : undefined,
    };
  }

  if (cell.state === "held") {
    const minsLeft = hold
      ? Math.max(1, Math.ceil((hold.expiresAt - options.nowMs) / 60_000))
      : undefined;
    return {
      visual: "paying",
      baseState: "held",
      cell,
      hold,
      minutesLeft: minsLeft,
      caption: hold?.customerName ? firstWord(hold.customerName) : "Paying",
      subCaption: minsLeft ? `${minsLeft}m hold` : "Paying",
    };
  }

  if (unit.sport === "swimming" && poolBookings && poolBookings.length > 0) {
    const slotEnd = cell.start + unit.slotMinutes;
    const minsLeft = Math.max(0, slotEnd - minute);
    if (options.isToday && options.isLive) {
      const ending = minsLeft <= 10;
      return {
        visual: ending ? "ending" : "playing",
        baseState: "booked",
        cell,
        poolBookings,
        minutesLeft: minsLeft,
        caption: `${poolBookings.length} booking${poolBookings.length > 1 ? "s" : ""}`,
        subCaption: ending ? `${minsLeft}m left` : "In pool",
      };
    }
    return {
      visual: "booked",
      baseState: "booked",
      cell,
      poolBookings,
      caption: `${poolBookings.length} booking${poolBookings.length > 1 ? "s" : ""}`,
      subCaption: firstWord(poolBookings[0].name),
    };
  }

  if (cell.state === "booked") {
    const slotEnd = cell.start + unit.slotMinutes;
    const minsLeft = Math.max(0, slotEnd - minute);
    const label = booking
      ? firstWord(booking.name)
      : cell.sample
        ? "Sample"
        : "Booked";

    if (options.isToday && options.isLive) {
      const ending = minsLeft <= 10;
      return {
        visual: ending ? "ending" : "playing",
        baseState: "booked",
        cell,
        booking,
        minutesLeft: minsLeft,
        caption: label,
        subCaption: ending ? `${minsLeft}m left` : `${minsLeft}m`,
      };
    }

    return {
      visual: "booked",
      baseState: "booked",
      cell,
      booking,
      caption: label,
      subCaption: booking?.takenBy ? "Walk-in" : booking ? "Online" : "Sample",
    };
  }

  return {
    visual: "free",
    baseState: "free",
    cell,
    poolBookings,
    caption: "Free",
  };
}

export function shortUnitLabel(unit: VenueUnitSchedule): string {
  const numMatch = /(\d+)$/.exec(unit.name);
  if (unit.sport === "padel") {
    return `${unit.area === "indoor" ? "IN" : "OUT"} ${numMatch?.[1] ?? unit.name}`;
  }
  if (unit.sport === "futsal") {
    const zone = unit.id.includes("south") ? "S" : "M";
    return `${zone}${numMatch?.[1] ?? ""}`;
  }
  if (unit.sport === "football") {
    return `Pitch ${numMatch?.[1] ?? unit.name}`;
  }
  if (unit.sport === "cricket") {
    if (unit.area === "field") return "Anvir Cricket Stadium";
    const prefix =
      unit.area === "indoor" ? "IN" : unit.area === "outdoor" ? "OUT" : "CON";
    return `${prefix} ${numMatch?.[1] ?? ""}`;
  }
  if (unit.sport === "swimming") return "Pool";
  if (unit.sport === "basketball") return "Arena";
  return numMatch?.[1] ?? unit.name;
}

export type BookingSearchHit = {
  booking: BookingView;
  sport: BookableSportId;
  unitId: string;
  unitName: string;
  start: number;
};

export function searchDayBookings(
  bookings: Record<string, BookingView>,
  units: VenueUnitSchedule[],
  query: string,
): BookingSearchHit[] {
  const text = query.trim().toLowerCase();
  if (text.length < 2) return [];
  const digits = text.replace(/[\s-]/g, "");
  const unitMap = new Map(units.map((u) => [u.id, u]));

  return Object.values(bookings)
    .filter((b) => {
      if (b.cancelled) return false;
      return (
        b.reference.toLowerCase().includes(text) ||
        b.name.toLowerCase().includes(text) ||
        b.unit.toLowerCase().includes(text) ||
        b.sport.toLowerCase().includes(text) ||
        (/^\d+$/.test(digits) && b.phone.includes(digits))
      );
    })
    .sort((a, b) => a.start - b.start)
    .slice(0, 8)
    .map((booking) => {
      const unit = unitMap.get(booking.unitId);
      return {
        booking,
        sport: booking.sportId,
        unitId: booking.unitId,
        unitName: unit?.name ?? booking.unit,
        start: booking.start,
      };
    });
}
