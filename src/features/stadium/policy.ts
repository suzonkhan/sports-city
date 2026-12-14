/**
 * Anvir Cricket Stadium booking policy (docs/BUSINESS_RULES.md). Pure
 * functions with no store, so the browser can preview what the server checks.
 * All times are Asia/Dhaka.
 */
import {
  findStadiumSlot,
  type Match,
  type Payment,
  type StadiumSlotId,
} from "@/data/stadium";
import { addDays, startsAt, venueClock } from "@/features/booking/rules";

/**
 * "half": under 4 days, 50% advance, rest before the first match.
 * "rolling": 4 days or more, 2 days up front, then one day at a time.
 */
export type PlanKind = "half" | "rolling";

export const ROLLING_FROM_DAYS = 4;
export const ROLLING_UPFRONT_DAYS = 2;
export const MAX_DAYS = 6;
export const DEFAULT_THRESHOLD_HOURS = 48;
export const MIN_THRESHOLD_HOURS = 1;
export const MAX_THRESHOLD_HOURS = 336;
export const REMINDER_EVERY_HOURS = 8;
export const CHANGE_NOTICE_HOURS = 48;
export const STADIUM_DAYS_AHEAD = 30;

const HOUR = 3_600_000;

export const planKindFor = (days: number): PlanKind =>
  days >= ROLLING_FROM_DAYS ? "rolling" : "half";

export function matchStart({ date, slotId }: Match) {
  return startsAt(date, findStadiumSlot(slotId)!.start);
}

export function matchEnd({ date, slotId }: Match) {
  return startsAt(date, findStadiumSlot(slotId)!.end);
}

/** Two sessions on one day clash when their hours overlap. */
export function slotsClash(a: Match, b: Match) {
  if (a.date !== b.date) return false;
  const x = findStadiumSlot(a.slotId)!;
  const y = findStadiumSlot(b.slotId)!;
  return x.start < y.end && y.start < x.end;
}

/** Same session on consecutive days from a start date. */
export function consecutiveMatches(
  slotId: StadiumSlotId,
  startDate: string,
  days: number,
): Match[] {
  return Array.from({ length: days }, (_, i) => ({
    slotId,
    date: addDays(startDate, i),
  }));
}

export const sortMatches = (matches: Match[]) =>
  [...matches].sort((a, b) => matchStart(a) - matchStart(b));

/** Why these matches cannot be booked now, or null. */
export function matchesProblem(matches: Match[], now: Date) {
  if (matches.length < 1 || matches.length > MAX_DAYS) {
    return `Book 1 to ${MAX_DAYS} days.`;
  }
  const today = venueClock(now).date;
  const last = addDays(today, STADIUM_DAYS_AHEAD);
  for (const match of matches) {
    if (!findStadiumSlot(match.slotId)) return "That session does not exist.";
    if (match.date > last) {
      return `Book up to ${STADIUM_DAYS_AHEAD} days ahead.`;
    }
    if (matchStart(match) <= now.getTime()) {
      return "That session has already started.";
    }
  }
  for (let i = 0; i < matches.length; i++) {
    for (let j = i + 1; j < matches.length; j++) {
      if (slotsClash(matches[i], matches[j])) {
        return "Two chosen sessions overlap.";
      }
    }
  }
  return null;
}

/** What the schedule is worked out from. */
export type Plan = {
  matches: Match[];
  pricePerMatch: number;
  kind: PlanKind;
  /** Hours before a match that its money must be in. Admin can change it. */
  thresholdHours: number;
  createdAt: number;
  payments: Payment[];
  refunds: Payment[];
};

export type InstallmentStatus = "paid" | "upcoming" | "due";

export type Installment = {
  index: number;
  label: string;
  amount: number;
  /** Paid so far toward this one. */
  paid: number;
  /** Epoch ms. Money is due from this moment. */
  dueAt: number;
  /** The match this payment must come before. Reminders stop when it starts. */
  beforeMatch: number;
  status: InstallmentStatus;
};

export const totalOf = (plan: Pick<Plan, "matches" | "pricePerMatch">) =>
  plan.matches.length * plan.pricePerMatch;

const sum = (items: Payment[]) => items.reduce((n, p) => n + p.amount, 0);

/** Money held: paid less anything given back. */
export const paidOf = (plan: Pick<Plan, "payments" | "refunds">) =>
  Math.max(0, sum(plan.payments) - sum(plan.refunds));

/**
 * The payment schedule. Money paid is applied to the earliest instalments
 * first, so cancelling a day changes the schedule without losing track.
 */
export function schedule(plan: Plan, now: Date): Installment[] {
  const matches = sortMatches(plan.matches);
  const n = matches.length;
  if (n === 0) return [];
  const price = plan.pricePerMatch;
  const total = price * n;
  const hold = plan.thresholdHours * HOUR;
  const starts = matches.map(matchStart);
  // A deadline that was already past at booking time is due at booking time.
  const deadline = (match: number) =>
    Math.max(plan.createdAt, starts[match] - hold);

  const raw: Omit<Installment, "index" | "paid" | "status">[] = [];
  if (plan.kind === "half") {
    const advance = Math.ceil(total / 2);
    raw.push({
      label: "50% advance",
      amount: advance,
      dueAt: plan.createdAt,
      beforeMatch: starts[0],
    });
    if (total - advance > 0) {
      raw.push({
        label: "Balance",
        amount: total - advance,
        dueAt: deadline(0),
        beforeMatch: starts[0],
      });
    }
  } else {
    const first = Math.min(ROLLING_UPFRONT_DAYS, n);
    raw.push({
      label: `Advance for the first ${first} days`,
      amount: first * price,
      dueAt: plan.createdAt,
      beforeMatch: starts[0],
    });
    // Day k is paid before day k-1 is played.
    for (let k = ROLLING_UPFRONT_DAYS; k < n; k++) {
      raw.push({
        label: `Day ${k + 1}`,
        amount: price,
        dueAt: deadline(k - 1),
        beforeMatch: starts[k - 1],
      });
    }
  }

  let money = paidOf(plan);
  return raw.map((item, index) => {
    const paid = Math.min(item.amount, money);
    money -= paid;
    const status: InstallmentStatus =
      paid >= item.amount
        ? "paid"
        : item.dueAt <= now.getTime()
          ? "due"
          : "upcoming";
    return { ...item, index, paid, status };
  });
}

/** What the customer pays to confirm: every instalment due at booking time. */
export function amountAtBooking(plan: Plan) {
  return schedule({ ...plan, payments: [], refunds: [] }, new Date(0))
    .filter((item) => item.dueAt <= plan.createdAt)
    .reduce((n, item) => n + item.amount, 0);
}

/** The first instalment still unpaid, with what is left on it. */
export function nextToPay(plan: Plan, now: Date) {
  const item = schedule(plan, now).find((entry) => entry.status !== "paid");
  return item && { ...item, remaining: item.amount - item.paid };
}

/** Money paid beyond what the matches now cost, to be given back. */
export const overpaid = (plan: Plan) =>
  Math.max(0, paidOf(plan) - totalOf(plan));

/**
 * Whether a reminder email is owed for an instalment: unpaid, past its
 * deadline, before the match, and 8 hours since the last one.
 */
export function reminderOwed(
  item: Installment,
  lastSent: number | undefined,
  now: Date,
) {
  if (item.status !== "due") return false;
  const t = now.getTime();
  if (t >= item.beforeMatch) return false;
  return lastSent === undefined || t - lastSent >= REMINDER_EVERY_HOURS * HOUR;
}

/** Why a customer may not cancel or move this match, or null when they may. */
export function changeBlock(match: Match, now: Date) {
  const notice = matchStart(match) - now.getTime();
  if (notice <= 0) return "played" as const;
  return notice < CHANGE_NOTICE_HOURS * HOUR ? ("late" as const) : null;
}
