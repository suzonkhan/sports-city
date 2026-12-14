import { io } from "next/cache";
import Link from "next/link";

import { bookingStore } from "@/data/booking-store";
import { STADIUM_NAME } from "@/data/stadium";
import { readVisitorId } from "@/features/booking/visitor";
import { paidOf, sortMatches, totalOf } from "@/features/stadium/policy";
import { matchLabel } from "@/features/stadium/schedule-table";
import { stadiumFor } from "@/features/stadium/service";
import { formatBdt } from "@/lib/format";

/** The signed-in customer's stadium bookings. Nothing shows when there are none. */
export async function StadiumBookings() {
  const visitorId = await readVisitorId();
  await io();
  const customer = bookingStore.customers.get(visitorId);
  const bookings = customer ? stadiumFor(bookingStore, customer.phone) : [];
  if (bookings.length === 0) return null;
  return (
    <section aria-labelledby="stadium" className="mt-10 rounded-xl border p-6">
      <h2 id="stadium" className="mb-3 text-xl font-bold">
        {STADIUM_NAME}
      </h2>
      <ul className="divide-y">
        {bookings.map((booking) => (
          <li key={booking.reference} className="py-3 text-sm">
            <Link
              href={`/book/stadium/${booking.reference}`}
              className="font-semibold underline"
            >
              {booking.reference}
            </Link>{" "}
            {booking.cancelledAt
              ? "(cancelled)"
              : `· paid ${formatBdt(paidOf(booking))} of ${formatBdt(totalOf(booking))}`}
            <span className="block text-muted-foreground">
              {sortMatches(booking.matches).map(matchLabel).join("; ")}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
