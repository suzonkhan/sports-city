import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";

import { PageHero } from "@/components/shared/page-hero";
import { QrCode } from "@/components/shared/qr-code";
import { Button } from "@/components/ui/button";
import { bookingStore } from "@/data/booking-store";
import { bookingGroup, findUnit } from "@/features/booking/service";
import {
  formatDay,
  formatSlot,
  unitSlotMinutes,
} from "@/features/booking/rules";
import { OrderSummary } from "@/features/booking/order-summary";
import {
  ensureDemoMember,
  gatePassVerification,
} from "@/features/booking/member-demo";
import { readVisitorId } from "@/features/booking/visitor";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = {
  title: "Booking confirmed",
  robots: { index: false },
};

async function Receipt({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  const visitorId = await readVisitorId();
  await io();
  ensureDemoMember(bookingStore, new Date());
  const booking = bookingStore.bookings.get(reference);

  // A reference alone is not enough: it takes the same device or number.
  const phone = bookingStore.customers.get(visitorId)?.phone;
  const own =
    booking?.visitorId === visitorId || booking?.customer.phone === phone;
  if (!booking || !own) {
    return (
      <div className="rounded-xl border bg-card p-6">
        <h2 className="text-xl font-bold">No booking to show</h2>
        <p className="mt-2 text-muted-foreground">
          Sign in under My bookings. Demo bookings are lost when it restarts.
        </p>
        <Button asChild className="mt-4">
          <Link href="/book">Back to booking</Link>
        </Button>
      </div>
    );
  }

  const { token, qrPayload } = gatePassVerification(booking);
  const others = bookingGroup(bookingStore, booking).filter(
    (item) => item.reference !== booking.reference,
  );

  return (
    <div className="rounded-xl border bg-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Booking reference</p>
          <p className="font-heading text-4xl font-extrabold tracking-wide">
            {booking.reference}
          </p>
        </div>
        <div className="flex flex-col items-center rounded-xl border border-dashed bg-muted/40 p-3 text-center">
          <QrCode
            value={qrPayload}
            label={`Gate pass QR code for ${booking.reference}`}
            size={96}
          />
          <p className="mt-1.5 font-mono text-xs font-bold">#{token}</p>
          <p className="text-[0.6875rem] font-semibold text-muted-foreground uppercase">
            {booking.cancelled ? "Void pass" : "Gate Pass"}
          </p>
        </div>
      </div>
      <p className="mt-4 rounded-lg border border-dashed p-3 text-sm">
        This is a demo. No money was taken and no court is reserved at the
        venue.
      </p>
      {booking.cancelled && (
        <p className="mt-4 font-semibold text-destructive">
          This booking was cancelled.
          {booking.cancelled.refund > 0 &&
            ` Refund recorded: ${formatBdt(booking.cancelled.refund)}.`}
        </p>
      )}
      {booking.rescheduled && (
        <p className="mt-4 font-semibold">Your booking has moved.</p>
      )}
      <div className="mt-6">
        <OrderSummary
          items={[booking]}
          pricing={booking.pricing}
          paid={booking.total}
        />
      </div>
      {others.length > 0 && (
        <section aria-labelledby="also" className="mt-6">
          <h2 id="also" className="mb-2 font-bold">
            Other days in this order
          </h2>
          <ul className="space-y-2 text-sm">
            {others.map((item) => {
              const unit = findUnit(item.unitId)!;
              return (
                <li key={item.reference}>
                  <Link
                    href={`/book/confirmed/${item.reference}`}
                    className="font-semibold underline"
                  >
                    {item.reference}
                  </Link>{" "}
                  · {formatDay(item.date)}, {unit.name},{" "}
                  {formatSlot(
                    unit.sport,
                    item.start,
                    unitSlotMinutes(unit, item.start),
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <p className="mt-4 text-sm text-muted-foreground">
        Booked for {booking.customer.name}, mobile ending{" "}
        {booking.customer.phone.slice(-3)}.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/bookings">My bookings</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/book">Book another slot</Link>
        </Button>
      </div>
    </div>
  );
}

export default function Page({
  params,
}: PageProps<"/book/confirmed/[reference]">) {
  return (
    <>
      <PageHero
        compact
        eyebrow="Online booking, demo"
        title="Booking confirmed"
        summary="Keep your reference."
      />
      <div className="mx-auto w-full max-w-xl px-4 py-10">
        <Suspense fallback={<p role="status">Loading your booking…</p>}>
          <Receipt params={params} />
        </Suspense>
      </div>
    </>
  );
}
