import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";

import { PageHero } from "@/components/shared/page-hero";
import { Button } from "@/components/ui/button";
import { bookingStore } from "@/data/booking-store";
import { releaseHold } from "@/features/booking/actions";
import { OrderSummary } from "@/features/booking/order-summary";
import { Countdown } from "@/features/booking/countdown";
import { PayPanel } from "@/features/booking/pay-panel";
import {
  amountDue,
  findUnit,
  getHold,
  groupTotal,
  holdGroup,
} from "@/features/booking/service";
import { SignInForm } from "@/features/booking/sign-in-form";
import { readVisitorId } from "@/features/booking/visitor";
import { StadiumCheckout } from "@/features/stadium/stadium-checkout";
import { takenByDate } from "@/features/stadium/service";
import { stadiumSlots } from "@/data/stadium";

export const metadata: Metadata = {
  title: "Confirm and pay",
  robots: { index: false },
};

const panel = "rounded-xl border bg-card p-6";

async function Checkout({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const visitorId = await readVisitorId();
  // The time must be read on each request, never while prerendering.
  await io();
  const now = new Date();
  const hold = getHold(bookingStore, id, visitorId, now);

  if (!hold) {
    return (
      <div className={panel}>
        <h2 className="text-xl font-bold">This hold has ended</h2>
        <p className="mt-2 text-muted-foreground">
          Slots are held for 10 minutes. Choose your time again.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/book">Back to booking</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/bookings">My bookings</Link>
          </Button>
        </div>
      </div>
    );
  }

  const customer = bookingStore.customers.get(visitorId);
  const group = holdGroup(bookingStore, hold);
  const stadiumDays = group.flatMap((item) => {
    const slot =
      findUnit(item.unitId)?.area === "field"
        ? stadiumSlots.find((s) => s.start === item.start)
        : undefined;
    return slot ? [{ date: item.date, slotId: slot.id }] : [];
  });
  const session = stadiumDays.length > 0;
  const moving = hold.rescheduleOf
    ? bookingStore.bookings.get(hold.rescheduleOf)
    : undefined;
  const due = moving && amountDue(bookingStore.venue, hold, moving.total);
  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      <section className={panel} aria-labelledby="summary">
        <h2 id="summary" className="mb-4 text-xl font-bold">
          {moving ? "Your new time" : "Your booking"}
        </h2>
        <OrderSummary
          items={group}
          pricing={bookingStore.venue}
          paid={moving?.total}
          due={due}
        />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <Countdown
            expiresAt={hold.expiresAt}
            secondsLeft={Math.ceil((hold.expiresAt - now.getTime()) / 1000)}
          />
          <form action={releaseHold.bind(null, hold.id)}>
            <Button type="submit" variant="link" className="h-auto p-0">
              Choose another time
            </Button>
          </form>
        </div>
      </section>
      <section className={panel} aria-labelledby="pay">
        <h2 id="pay" className="mb-4 text-xl font-bold">
          {customer || session ? "Payment" : "Your mobile number"}
        </h2>
        {session ? (
          <StadiumCheckout
            holdId={hold.id}
            matches={stadiumDays}
            nowMs={now.getTime()}
            price={bookingStore.venue.rates.stadiumSession}
            taken={takenByDate(bookingStore, now)}
            customerName={customer?.name}
            signIn={<SignInForm />}
          />
        ) : customer ? (
          <PayPanel
            holdId={hold.id}
            total={due ?? groupTotal(bookingStore.venue, group)}
            name={customer.name}
          />
        ) : (
          <SignInForm />
        )}
      </section>
    </div>
  );
}

export default function Page({ params }: PageProps<"/book/checkout/[id]">) {
  return (
    <>
      <PageHero
        compact
        eyebrow="Online booking, demo"
        title="Confirm and pay"
        summary="Check your slot, confirm your number, then pay."
      />
      <div className="mx-auto w-full max-w-4xl px-4 py-10">
        <Suspense fallback={<p role="status">Loading your slot…</p>}>
          <Checkout params={params} />
        </Suspense>
      </div>
    </>
  );
}
