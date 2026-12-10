import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { seedBallBoys, slotKey } from "@/data/ball-boys";
import { bookingStore } from "@/data/booking-store";
import { bookableSports, units } from "@/data/units";
import { AdminTopbar } from "@/features/admin/topbar";
import { bookableDates } from "@/features/booking/rules";
import { BookingList } from "@/features/staff/booking-list";
import { ensureDemoSchedule } from "@/features/staff/demo-seed";
import { isSellable, listBookings } from "@/features/staff/service";
import { currentStaff } from "@/features/staff/session";

export const metadata: Metadata = { title: "Booking list" };

async function Bookings() {
  const staff = await currentStaff();
  if (!staff) redirect("/admin/sign-in");
  const now = new Date();
  ensureDemoSchedule(bookingStore, now);

  const bookings = listBookings(bookingStore).map((item) => ({
    ...item,
    past: !isSellable(item.sportId, item.date, item.start, now),
  }));

  const ballBoys = (
    bookingStore.ballBoys?.length ? bookingStore.ballBoys : seedBallBoys
  )
    .filter((item) => item.active)
    .map(({ id, name }) => ({ id, name }));

  const assignments = Object.fromEntries(
    bookings.flatMap((item) => {
      const key = slotKey({
        unitId: item.unitId,
        date: item.date,
        start: item.start,
      });
      const boyId = bookingStore.ballBoyAssignments?.get(key);
      return boyId ? [[key, boyId]] : [];
    }),
  );

  const sports = bookableSports.map(({ id, name }) => ({ id, name }));
  const courts = units.map(({ id, name, sport }) => ({ id, name, sport }));
  const staffNames = bookingStore.staff.map((item) => item.name);

  return (
    <>
      <AdminTopbar
        title="Booking list"
        subtitle="All slot bookings, search, ball boy assignment, move and cancellation"
        staffName={staff.name}
        role={staff.role}
      />
      <BookingList
        bookings={bookings}
        sports={sports}
        courts={courts}
        staffNames={staffNames}
        ballBoys={ballBoys}
        assignments={assignments}
        racketRate={bookingStore.venue.rates.racket}
        moveDates={staff.role === "admin" ? bookableDates(now) : undefined}
      />
    </>
  );
}

export default function Page() {
  return (
    <div className="rise">
      <Suspense fallback={<p role="status">Loading bookings…</p>}>
        <Bookings />
      </Suspense>
    </div>
  );
}
