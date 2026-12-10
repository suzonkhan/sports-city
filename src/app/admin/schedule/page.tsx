import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { seedBallBoys, slotKey } from "@/data/ball-boys";
import { bookingStore } from "@/data/booking-store";
import { bookableSports } from "@/data/units";
import { AdminTopbar } from "@/features/admin/topbar";
import { bookableDates, formatDay, isWeekend } from "@/features/booking/rules";
import { ScheduleGrid } from "@/features/staff/schedule-grid";
import { ensureDemoSchedule } from "@/features/staff/demo-seed";
import {
  daySchedule,
  describeBlock,
  describeBooking,
  describeHold,
} from "@/features/staff/service";
import { currentStaff } from "@/features/staff/session";

export const metadata: Metadata = { title: "Admin schedule" };

type Query = { sport?: string | string[]; date?: string | string[] };

async function Schedule({ searchParams }: { searchParams: Promise<Query> }) {
  // Check before reading anything about customers.
  const staff = await currentStaff();
  if (!staff) redirect("/admin/sign-in");
  const query = await searchParams;
  const now = new Date();
  ensureDemoSchedule(bookingStore, now);
  const sport =
    bookableSports.find((item) => item.id === query.sport) ?? bookableSports[0];
  const dates = bookableDates(now);
  const date = dates.find((item) => item === query.date) ?? dates[0];

  const rows = daySchedule(bookingStore, sport.id, date, now);
  const bookings = Object.fromEntries(
    rows
      .flatMap((row) => row.cells)
      .flatMap((cell) => (cell.reference ? [cell.reference] : []))
      .map((ref) => [
        ref,
        describeBooking(bookingStore, bookingStore.bookings.get(ref)!),
      ]),
  );

  const holds = Object.fromEntries(
    rows
      .flatMap((row) => row.cells)
      .flatMap((cell) => (cell.holdId ? [cell.holdId] : []))
      .flatMap((id) => {
        const hold = bookingStore.holds.get(id);
        return hold ? [[id, describeHold(bookingStore, hold)]] : [];
      }),
  );

  const blocks = Object.fromEntries(
    rows
      .flatMap((row) => row.cells)
      .flatMap((cell) => (cell.blockId ? [cell.blockId] : []))
      .flatMap((id) => {
        const block = bookingStore.venue.blocks.find((b) => b.id === id);
        return block ? [[id, describeBlock(bookingStore, block)]] : [];
      }),
  );

  const ballBoys = (
    bookingStore.ballBoys?.length ? bookingStore.ballBoys : seedBallBoys
  )
    .filter((item) => item.active)
    .map(({ id, name }) => ({ id, name }));
  const assignments = Object.fromEntries(
    rows.flatMap((row) =>
      row.cells.flatMap((cell) => {
        const boyId = bookingStore.ballBoyAssignments?.get(
          slotKey({ unitId: row.id, date, start: cell.start }),
        );
        return boyId ? [[`${row.id}|${cell.start}`, boyId]] : [];
      }),
    ),
  );

  const sportOptions = bookableSports.map((item) => ({
    key: item.id,
    text: item.name,
    href: `/admin/schedule?sport=${item.id}&date=${date}`,
    current: item.id === sport.id,
  }));

  const dayOptions = dates.map((item, index) => ({
    key: item,
    text: index === 0 ? "Today" : formatDay(item),
    href: `/admin/schedule?sport=${sport.id}&date=${item}`,
    current: item === date,
    weekend: isWeekend(item, bookingStore.venue.holidays),
  }));

  return (
    <>
      <AdminTopbar
        title="Schedule"
        subtitle={`${sport.name} · ${formatDay(date)} · Walk-in cash sales and court bookings`}
        staffName={staff.name}
        role={staff.role}
      />
      <ScheduleGrid
        key={`${sport.id}-${date}`}
        sport={sport.id}
        sportName={sport.name}
        date={date}
        rows={rows}
        bookings={bookings}
        holds={holds}
        blocks={blocks}
        ballBoys={ballBoys}
        assignments={assignments}
        racketRate={bookingStore.venue.rates.racket}
        serverNow={now.getTime()}
        moveDates={staff.role === "admin" ? dates : undefined}
        sportOptions={sportOptions}
        dayOptions={dayOptions}
      />
    </>
  );
}

export default function Page({ searchParams }: PageProps<"/admin/schedule">) {
  return (
    <div className="rise">
      <Suspense fallback={<p role="status">Loading the schedule…</p>}>
        <Schedule searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
