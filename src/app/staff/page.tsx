import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { bookingStore } from "@/data/booking-store";
import { bookableSports } from "@/data/units";
import { bookableDates, formatDay } from "@/features/booking/rules";
import { ScheduleGrid } from "@/features/staff/schedule-grid";
import { daySchedule, describeBooking } from "@/features/staff/service";
import { currentStaff } from "@/features/staff/session";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Staff schedule" };

type Query = { sport?: string | string[]; date?: string | string[] };

const pill =
  "block rounded-full border px-3 py-1.5 text-sm font-semibold whitespace-nowrap";

async function Schedule({ searchParams }: { searchParams: Promise<Query> }) {
  // Check before reading anything about customers.
  const staff = await currentStaff();
  if (!staff) redirect("/staff/sign-in");
  const query = await searchParams;
  const now = new Date();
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

  const choices = (
    label: string,
    items: { key: string; text: string; href: string; current: boolean }[],
  ) => (
    <nav aria-label={label}>
      <ul className="flex gap-2 overflow-x-auto p-1">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              aria-current={item.current ? "true" : undefined}
              className={cn(
                pill,
                item.current
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card",
              )}
            >
              {item.text}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <div className="space-y-3">
      {choices(
        "Sport",
        bookableSports.map((item) => ({
          key: item.id,
          text: item.name,
          href: `/staff?sport=${item.id}&date=${date}`,
          current: item.id === sport.id,
        })),
      )}
      {choices(
        "Day",
        dates.map((item, index) => ({
          key: item,
          text: index === 0 ? "Today" : formatDay(item),
          href: `/staff?sport=${sport.id}&date=${item}`,
          current: item === date,
        })),
      )}
      <ScheduleGrid
        key={`${sport.id}-${date}`}
        sport={sport.id}
        date={date}
        rows={rows}
        bookings={bookings}
        racketRate={bookingStore.venue.rates.racket}
        moveDates={staff.role === "admin" ? dates : undefined}
      />
    </div>
  );
}

export default function Page({ searchParams }: PageProps<"/staff">) {
  return (
    <>
      <h1 className="mb-3 text-2xl font-bold">Schedule</h1>
      <Suspense fallback={<p role="status">Loading the schedule…</p>}>
        <Schedule searchParams={searchParams} />
      </Suspense>
    </>
  );
}
