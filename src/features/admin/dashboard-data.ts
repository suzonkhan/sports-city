import type { BookingStore } from "@/data/booking-store";
import { bookableSports, units, type BookableSportId } from "@/data/units";
import {
  addDays,
  bookableDates,
  DAYS_AHEAD,
  formatDay,
  formatTime,
  venueClock,
} from "@/features/booking/rules";
import { report } from "@/features/staff/admin";
import { daySchedule, describeBooking } from "@/features/staff/service";
import { formatBdt } from "@/lib/format";

export type ActivityItem = {
  id: string;
  kind: "online" | "walk-in" | "hold" | "cancel" | "block";
  who: string;
  what: string;
  meta: string;
  time: string;
  amount: string | null;
};

export type SportOccupancy = {
  id: BookableSportId;
  name: string;
  filled: number;
  liveFilled: number;
  total: number;
  scheduledValue: number;
  liveValue: number;
  accent: string;
};

export type DashboardSnapshot = {
  today: string;
  todaySubtitle: string;
  netRevenue: number;
  paidRevenue: number;
  refunded: number;
  activeBookings: number;
  cancelledBookings: number;
  onlineCount: number;
  walkInCount: number;
  filledToday: number;
  liveFilledToday: number;
  totalSlotsToday: number;
  occupancyPct: number;
  openCourts: number;
  totalCourts: number;
  closedCourts: number;
  activeBlocksCount: number;
  holidaysCount: number;
  sportOccupancy: SportOccupancy[];
  bySportColumns: { label: string; collected: number; target: number }[];
  daily7Columns: { label: string; collected: number; target: number }[];
  daily14Columns: { label: string; collected: number; target: number }[];
  peakHours: number[];
  peakLabels: string[];
  busiestIndex: number;
  busiestHourLabel: string;
  sparkline: number[];
  recentActivity: ActivityItem[];
  upcomingBlocks: {
    id: string;
    label: string;
    when: string;
    reason: string;
  }[];
  upcomingHolidays: { date: string; label: string }[];
  rates: { label: string; price: number }[];
};

const isFilledState = (state: string) => state === "booked" || state === "held";

export function buildDashboardSnapshot(
  store: BookingStore,
  now: Date,
): DashboardSnapshot {
  const today = venueClock(now).date;
  const dates = bookableDates(now);
  const lastDate = dates[dates.length - 1];
  const summary = report(
    store,
    addDays(today, -30),
    addDays(today, DAYS_AHEAD),
  );

  const onlineRow = summary.byChannel[0];
  const walkInRow = summary.byChannel[1];

  const todaySubtitle = `Today at ABG Sports City · ${new Intl.DateTimeFormat(
    "en-GB",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Dhaka",
    },
  ).format(now)}`;

  // Hourly buckets from 8:00 (480m) to 22:00 (1320m) => 15 hours
  const hourBuckets = Array.from({ length: 15 }, () => 0);
  const peakLabels = hourBuckets.map((_, i) => {
    const h = i + 8;
    if (i % 3 !== 0) return "";
    return h === 12 ? "12p" : h > 12 ? `${h - 12}p` : `${h}a`;
  });

  const sportOccupancy: SportOccupancy[] = bookableSports.map((sport) => {
    const rows = daySchedule(store, sport.id, today, now);
    let filled = 0;
    let liveFilled = 0;
    let total = 0;
    let scheduledValue = 0;
    let liveValue = 0;

    for (const row of rows) {
      for (const cell of row.cells) {
        total += 1;
        if (isFilledState(cell.state)) {
          filled += 1;
          scheduledValue += cell.price;
          const hourIdx = Math.floor(cell.start / 60) - 8;
          if (hourIdx >= 0 && hourIdx < hourBuckets.length) {
            hourBuckets[hourIdx] += 1;
          }
        }
        if (isFilledState(cell.state) && !cell.sample) {
          liveFilled += 1;
          liveValue += cell.price;
        }
      }
    }

    return {
      id: sport.id,
      name: sport.name,
      filled,
      liveFilled,
      total,
      scheduledValue,
      liveValue,
      accent: `var(--sport-${sport.id})`,
    };
  });

  const filledToday = sportOccupancy.reduce((s, x) => s + x.filled, 0);
  const liveFilledToday = sportOccupancy.reduce((s, x) => s + x.liveFilled, 0);
  const totalSlotsToday = sportOccupancy.reduce((s, x) => s + x.total, 0);
  const occupancyPct =
    totalSlotsToday > 0 ? Math.round((filledToday / totalSlotsToday) * 100) : 0;

  let busiestIndex = 0;
  for (let i = 1; i < hourBuckets.length; i++) {
    if (hourBuckets[i] > hourBuckets[busiestIndex]) busiestIndex = i;
  }
  const busiestHourLabel = formatTime((busiestIndex + 8) * 60);

  const bySportColumns = sportOccupancy.map((s) => ({
    label: s.name.split(" ")[0],
    collected: s.liveValue > 0 ? s.liveValue : s.scheduledValue,
    target: Math.round(
      (s.liveValue > 0 ? s.liveValue : s.scheduledValue) * 1.15,
    ),
  }));

  const daily14Columns = dates.slice(0, 14).map((d) => {
    const dayReport = report(store, d, d).all;
    let demandValue = 0;
    for (const sport of bookableSports) {
      for (const row of daySchedule(store, sport.id, d, now)) {
        for (const cell of row.cells) {
          if (isFilledState(cell.state)) demandValue += cell.price;
        }
      }
    }
    const collected = dayReport.net > 0 ? dayReport.net : demandValue;
    return {
      label:
        d === today ? "Today" : (formatDay(d).split(", ")[1] ?? d.slice(5)),
      collected,
      target: Math.round(collected * 1.12),
    };
  });

  const daily7Columns = daily14Columns.slice(0, 7);
  const sparkline = daily14Columns.map((d) => d.collected);

  const totalCourts = units.length;
  const closedCourts = store.venue.closedUnits.size;
  const openCourts = totalCourts - closedCourts;
  const aheadBlocks = store.venue.blocks
    .filter((b) => b.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || a.from - b.from);

  const recentActivity: ActivityItem[] = [
    ...[...store.bookings.values()]
      .reverse()
      .slice(0, 6)
      .map((booking): ActivityItem => {
        const view = describeBooking(store, booking);
        if (view.cancelled) {
          return {
            id: `cancel-${view.reference}`,
            kind: "cancel",
            who: view.name,
            what: `Cancelled · ${view.unit}`,
            meta: `${view.reference} · ${view.cancelled.reason}`,
            time: formatDay(view.date),
            amount: formatBdt(view.cancelled.refund),
          };
        }
        return {
          id: `book-${view.reference}`,
          kind: view.takenBy ? "walk-in" : "online",
          who: view.name,
          what: `${view.sport} · ${view.unit}`,
          meta: `${view.reference} · ${view.takenBy ? `Cash to ${view.takenBy}` : "Online"}`,
          time: `${formatDay(view.date)}, ${formatTime(view.start)}`,
          amount: formatBdt(view.total),
        };
      }),
    ...[...store.holds.values()]
      .filter((h) => h.expiresAt > now.getTime())
      .slice(0, 2)
      .map((hold): ActivityItem => ({
        id: `hold-${hold.id}`,
        kind: "hold",
        who: "Online customer",
        what: "Payment in progress",
        meta: `${hold.unitId} · ${formatTime(hold.start)}`,
        time: formatDay(hold.date),
        amount: null,
      })),
  ].slice(0, 6);

  const upcomingBlocks = aheadBlocks.slice(0, 5).map((b) => ({
    id: b.id,
    label: b.label,
    when: `${formatDay(b.date)}, ${formatTime(b.from)}–${formatTime(b.to)}`,
    reason: b.reason,
  }));

  const upcomingHolidays = store.venue.holidays
    .filter((d) => d >= today && d <= lastDate)
    .slice(0, 4)
    .map((d) => ({ date: d, label: formatDay(d) }));

  const rates = [
    { label: "Futsal (1.5 h)", price: store.venue.rates.futsal },
    { label: "Football floodlit", price: store.venue.rates.footballFloodlit },
    { label: "Padel indoor", price: store.venue.rates.padelIndoor },
    { label: "Padel outdoor", price: store.venue.rates.padelOutdoor },
    { label: "Badminton (1 h)", price: store.venue.rates.badminton },
    { label: "Squash (1 h)", price: store.venue.rates.squash },
    { label: "Swimming (1 h)", price: store.venue.rates.swimming },
    { label: "Cricket indoor (1 h)", price: store.venue.rates.cricketIndoor },
    { label: "Cricket outdoor (1 h)", price: store.venue.rates.cricketOutdoor },
    {
      label: "Cricket concrete (1 h)",
      price: store.venue.rates.cricketConcrete,
    },
    {
      label: "Anvir Cricket Stadium (session)",
      price: store.venue.rates.stadiumSession,
    },
  ];

  return {
    today,
    todaySubtitle,
    netRevenue: summary.all.net,
    paidRevenue: summary.all.paid,
    refunded: summary.all.refunded,
    activeBookings: summary.all.bookings,
    cancelledBookings: summary.all.cancelled,
    onlineCount: onlineRow.bookings,
    walkInCount: walkInRow.bookings,
    filledToday,
    liveFilledToday,
    totalSlotsToday,
    occupancyPct,
    openCourts,
    totalCourts,
    closedCourts,
    activeBlocksCount: aheadBlocks.length,
    holidaysCount: store.venue.holidays.length,
    sportOccupancy,
    bySportColumns,
    daily7Columns,
    daily14Columns,
    peakHours: hourBuckets,
    peakLabels,
    busiestIndex,
    busiestHourLabel,
    sparkline,
    recentActivity,
    upcomingBlocks,
    upcomingHolidays,
    rates,
  };
}
