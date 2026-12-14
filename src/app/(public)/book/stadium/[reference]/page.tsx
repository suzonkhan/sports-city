import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";

import { PageHero } from "@/components/shared/page-hero";
import { Button } from "@/components/ui/button";
import { bookingStore } from "@/data/booking-store";
import { STADIUM_NAME } from "@/data/stadium";
import { addDays, venueClock } from "@/features/booking/rules";
import { SignInForm } from "@/features/booking/sign-in-form";
import { readVisitorId } from "@/features/booking/visitor";
import { DayActions, PayNextButton } from "@/features/stadium/day-actions";
import {
  changeBlock,
  nextToPay,
  paidOf,
  schedule,
  sortMatches,
  STADIUM_DAYS_AHEAD,
  totalOf,
} from "@/features/stadium/policy";
import { ScheduleTable, matchLabel } from "@/features/stadium/schedule-table";
import { ownBooking, runReminders } from "@/features/stadium/service";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = {
  title: "Your stadium booking",
  robots: { index: false },
};

const panel = "rounded-xl border bg-card p-6";

async function Detail({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  const visitorId = await readVisitorId();
  await io();
  const now = new Date();
  const customer = bookingStore.customers.get(visitorId);
  if (!customer) {
    return (
      <section className={panel}>
        <h2 className="mb-4 text-xl font-bold">Confirm your mobile number</h2>
        <SignInForm />
      </section>
    );
  }
  // Demo stand-in for a scheduler.
  runReminders(bookingStore, now);
  const booking = ownBooking(bookingStore, reference, customer.phone);
  if (!booking) {
    return (
      <section className={panel}>
        <h2 className="text-xl font-bold">Booking not found</h2>
        <Button asChild className="mt-4">
          <Link href="/book?sport=cricket&court=field">Book the stadium</Link>
        </Button>
      </section>
    );
  }
  const today = venueClock(now).date;
  const dates = Array.from({ length: STADIUM_DAYS_AHEAD + 1 }, (_, i) =>
    addDays(today, i),
  );
  const items = schedule(booking, now);
  const next = nextToPay(booking, now);
  const matches = sortMatches(booking.matches);

  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      <section className={panel} aria-labelledby="days">
        <h2 id="days" className="mb-1 text-xl font-bold">
          {booking.reference}
        </h2>
        <p className="mb-4 text-sm text-muted-foreground">
          {booking.cancelledAt
            ? "Cancelled."
            : `Paid ${formatBdt(paidOf(booking))} of ${formatBdt(totalOf(booking))}.`}
        </p>
        <ul className="space-y-4">
          {matches.map((match, index) => (
            <li key={`${match.date}-${match.slotId}`} className="border-t pt-3">
              <p className="mb-2 font-semibold">{matchLabel(match)}</p>
              {!booking.cancelledAt && (
                <DayActions
                  reference={booking.reference}
                  index={index}
                  dates={dates}
                  current={match}
                  allowed={changeBlock(match, now) === null}
                />
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className={panel} aria-labelledby="pay">
        <h2 id="pay" className="mb-4 text-xl font-bold">
          Payments
        </h2>
        <ScheduleTable items={items} createdAt={booking.createdAt} />
        {next && !booking.cancelledAt && (
          <div className="mt-4 space-y-2 border-t pt-4">
            {next.status === "due" && (
              <p role="status" className="text-sm font-semibold">
                This payment is due now. We email a reminder every 8 hours until
                it is paid.
              </p>
            )}
            <PayNextButton
              reference={booking.reference}
              amount={next.remaining}
              label={next.label}
            />
          </div>
        )}
        <p className="mt-4 text-sm text-muted-foreground">
          Demo payment. Your venue, {STADIUM_NAME}, takes no card details here.
        </p>
      </section>
    </div>
  );
}

export default function Page({
  params,
}: PageProps<"/book/stadium/[reference]">) {
  return (
    <>
      <PageHero
        compact
        eyebrow="Online booking, demo"
        title="Your stadium booking"
        summary="See what is paid, pay the next day, or move or cancel a day."
      />
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <Suspense fallback={<p role="status">Loading your booking…</p>}>
          <Detail params={params} />
        </Suspense>
      </div>
    </>
  );
}
