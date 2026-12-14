/**
 * Slot, date and price rules from docs/BUSINESS_RULES.md. Pure functions; all
 * dates and times are Asia/Dhaka.
 */
import { addOns } from "@/data/add-ons";
import { stadiumSlots } from "@/data/stadium";
import type { Pricing, Swimmers } from "@/data/booking-store";
import type { Rates } from "@/data/rates";
import { bookableSports, type BookableSportId, type Unit } from "@/data/units";

/** Minutes after midnight. */
export const OPENS = 8 * 60;
export const CLOSES = 23 * 60;
export const PEAK_FROM = 17 * 60;
export const FLOODLIT_FROM = 15 * 60 + 30;
export const DAYS_AHEAD = 14;
export const HOLD_MINUTES = 10;
export const RESCHEDULE_HOURS = 24;
/** A doubles court takes four players. */
export const MAX_RACKETS = 4;

export function slotMinutes(sport: BookableSportId) {
  return bookableSports.find((item) => item.id === sport)!.slotMinutes;
}

/** The stadium's sessions differ in length, so they are found by start. */
export function unitSlotMinutes(unit: Unit, start?: number) {
  if (unit.area === "field") {
    const session = stadiumSlots.find((item) => item.start === start);
    if (session) return session.end - session.start;
  }
  return unit.slotMinutes ?? slotMinutes(unit.sport);
}

/** Fixed, back to back from opening; the last one ends by closing. */
export function slotStarts(sport: BookableSportId) {
  const length = slotMinutes(sport);
  const starts: number[] = [];
  for (let start = OPENS; start + length <= CLOSES; start += length) {
    starts.push(start);
  }
  return starts;
}

export function unitSlotStarts(unit: Unit) {
  if (unit.area === "field") return stadiumSlots.map((item) => item.start);
  const length = unitSlotMinutes(unit);
  const starts: number[] = [];
  for (let start = OPENS; start + length <= CLOSES; start += length) {
    starts.push(start);
  }
  return starts;
}

const dhaka = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Dhaka",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** The date and time at the venue, whatever zone the server is in. */
export function venueClock(now: Date) {
  const part = Object.fromEntries(
    dhaka.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  return {
    date: `${part.year}-${part.month}-${part.day}`,
    minutes: Number(part.hour) * 60 + Number(part.minute),
  };
}

export function addDays(date: string, days: number) {
  const moved = new Date(`${date}T00:00:00Z`);
  moved.setUTCDate(moved.getUTCDate() + days);
  return moved.toISOString().slice(0, 10);
}

/** Today and the following 14 days. */
export function bookableDates(now: Date) {
  const { date } = venueClock(now);
  return Array.from({ length: DAYS_AHEAD + 1 }, (_, i) => addDays(date, i));
}

/** A slot can be booked until the moment it starts. */
export function isBookableTime(date: string, start: number, now: Date) {
  const clock = venueClock(now);
  if (!bookableDates(now).includes(date)) return false;
  return date > clock.date || start > clock.minutes;
}

/** Friday, Saturday and listed holidays. */
export function isWeekend(date: string, holidayList: readonly string[] = []) {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day === 5 || day === 6 || holidayList.includes(date);
}

/** Price of one slot in whole BDT. */
export function slotPrice(
  unit: Unit,
  date: string,
  start: number,
  { rates, holidays }: Pricing,
) {
  if (unit.sport === "football") {
    return start >= FLOODLIT_FROM ? rates.footballFloodlit : rates.footballDay;
  }
  const rate = rates[unit.rate];
  if (typeof rate === "number") return rate;
  const band = rate[isWeekend(date, holidays) ? "weekend" : "weekday"];
  return band[start >= PEAK_FROM ? "peak" : "offPeak"];
}

/** Most passes of one kind in a single booking. */
export const MAX_SWIMMERS = 10;
export const MAX_FAMILIES = 5;

export const defaultSwimmers: Swimmers = { kids: 0, adults: 1, families: 0 };

/** A pool booking made before passes existed counts as one adult. */
export const swimmersOf = (extras: { swimmers?: Swimmers }) =>
  extras.swimmers ?? defaultSwimmers;

/** Pool passes: kids and adults per person, families per pass. Whole BDT. */
export function swimmerPrice(
  swimmers: Swimmers,
  rates: Pick<Rates, "swimming" | "swimmingKid" | "swimmingFamily">,
) {
  return (
    swimmers.kids * rates.swimmingKid +
    swimmers.adults * rates.swimming +
    swimmers.families * rates.swimmingFamily
  );
}

export function racketPrice(unit: Unit, rackets: number, { rates }: Pricing) {
  return unit.sport === "padel" ? rackets * rates.racket : 0;
}

/** Add-ons offered for a sport (and optional unit area). */
export function availableAddOns(sport: BookableSportId, area?: Unit["area"]) {
  return addOns[sport].filter(
    (item) => !item.areas || (area !== undefined && item.areas.includes(area)),
  );
}

/** The chosen add-ons that this sport (and unit area) offers, in list order. */
export function chosenAddOns(
  sport: BookableSportId,
  ids: readonly string[],
  area?: Unit["area"],
) {
  return availableAddOns(sport, area).filter((item) => ids.includes(item.id));
}

/** A promo takes a percentage off the court price only, in whole BDT. */
export function discountOn(court: number, percent: number) {
  return Math.floor((court * percent) / 100);
}

export function formatTime(minutes: number) {
  const hour = Math.floor(minutes / 60);
  const rest = String(minutes % 60).padStart(2, "0");
  return `${hour % 12 || 12}:${rest} ${hour < 12 ? "AM" : "PM"}`;
}

export function formatSlot(
  sport: BookableSportId,
  start: number,
  duration: number = slotMinutes(sport),
) {
  return `${formatTime(start)} to ${formatTime(start + duration)}`;
}

export function formatDay(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** The instant a slot starts. Dhaka has no daylight saving. */
export function startsAt(date: string, start: number) {
  return Date.parse(`${date}T00:00:00+06:00`) + start * 60_000;
}

/** Why a customer may not move a booking, or null when they may. */
export function rescheduleBlock(
  booking: {
    date: string;
    start: number;
    rescheduled?: boolean;
    cancelled?: object;
  },
  now: Date,
) {
  if (booking.cancelled) return "cancelled";
  if (booking.rescheduled) return "moved";
  const notice = startsAt(booking.date, booking.start) - now.getTime();
  return notice < RESCHEDULE_HOURS * 3_600_000 ? "late" : null;
}
