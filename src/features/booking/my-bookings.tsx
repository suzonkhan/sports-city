import { io } from "next/cache";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { bookingStore, type Booking } from "@/data/booking-store";
import { bookableSports } from "@/data/units";
import { signOut } from "@/features/booking/actions";
import {
  formatDay,
  formatSlot,
  rescheduleBlock,
  startsAt,
} from "@/features/booking/rules";
import { bookingsFor, findUnit } from "@/features/booking/service";
import { SignInForm } from "@/features/booking/sign-in-form";
import { readVisitorId } from "@/features/booking/visitor";
import { formatBdt } from "@/lib/format";

const panel = "rounded-xl border bg-card p-6";

const blocked = {
  moved: "Already moved once.",
  late: "Cannot be moved in the 24 hours before the start.",
  cancelled: "Cancelled by the venue.",
};

function Card({ booking, now }: { booking: Booking; now: Date }) {
  const unit = findUnit(booking.unitId)!;
  const sport = bookableSports.find((item) => item.id === unit.sport)!;
  const past = startsAt(booking.date, booking.start) <= now.getTime();
  const block = rescheduleBlock(booking, now);
  const title = `${sport.name}, ${unit.name}`;

  return (
    <li className={panel}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">{title}</h3>
          <p className="text-muted-foreground">
            {formatDay(booking.date)}, {formatSlot(unit.sport, booking.start)}
          </p>
        </div>
        <p className="text-right font-bold tabular-nums">
          {formatBdt(booking.total)}
          <span className="block text-sm font-normal text-muted-foreground">
            {booking.reference}
          </span>
        </p>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t pt-4">
        <Button asChild variant="outline" size="sm">
          <Link
            href={`/book/confirmed/${booking.reference}`}
            aria-label={`View ${booking.reference}`}
          >
            View
          </Link>
        </Button>
        {booking.cancelled && (
          <p className="text-sm font-semibold text-destructive">
            {blocked.cancelled}
            {booking.cancelled.refund > 0 &&
              ` Refund recorded: ${formatBdt(booking.cancelled.refund)}.`}
          </p>
        )}
        {!past &&
          !booking.cancelled &&
          (block ? (
            <p className="text-sm text-muted-foreground">{blocked[block]}</p>
          ) : (
            <Button asChild size="sm">
              <Link
                href={`/book/reschedule/${booking.reference}`}
                aria-label={`Reschedule ${booking.reference}`}
              >
                Reschedule
              </Link>
            </Button>
          ))}
      </div>
    </li>
  );
}

/** Everything booked with the signed-in mobile number. */
export async function MyBookings() {
  const visitorId = await readVisitorId();
  // The time must be read on each request, never while prerendering.
  await io();
  const now = new Date();
  const customer = bookingStore.customers.get(visitorId);

  if (!customer) {
    return (
      <div className={`${panel} mx-auto max-w-md`}>
        <h2 className="mb-4 text-xl font-bold">Your mobile number</h2>
        <SignInForm />
      </div>
    );
  }

  const all = bookingsFor(bookingStore, customer.phone);
  const ahead = (booking: Booking) =>
    startsAt(booking.date, booking.start) > now.getTime();
  const groups = [
    { title: "Upcoming", items: all.filter(ahead) },
    { title: "Past", items: all.filter((b) => !ahead(b)).reverse() },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          Signed in as <strong>{customer.name}</strong>, mobile ending{" "}
          {customer.phone.slice(-3)}.
        </p>
        <form action={signOut}>
          <Button type="submit" variant="outline" size="sm">
            Sign out
          </Button>
        </form>
      </div>

      {groups.length === 0 && (
        <div className={panel}>
          <h2 className="text-xl font-bold">No bookings yet</h2>
          <Button asChild className="mt-4">
            <Link href="/book">Book a slot</Link>
          </Button>
        </div>
      )}
      {groups.map((group) => (
        <section key={group.title}>
          <h2 className="mb-3 text-xl font-bold">{group.title}</h2>
          <ul className="space-y-3">
            {group.items.map((booking) => (
              <Card key={booking.reference} booking={booking} now={now} />
            ))}
          </ul>
        </section>
      ))}

      <p className="text-sm text-muted-foreground">
        A booking can be moved once, up to 24 hours before it starts, within the
        same sport. A dearer time costs the difference; a cheaper one is not
        refunded. Bookings cannot be cancelled for a refund.
      </p>
    </div>
  );
}
