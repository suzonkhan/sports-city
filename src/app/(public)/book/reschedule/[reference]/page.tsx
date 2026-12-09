import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";

import { PageHero } from "@/components/shared/page-hero";
import { Button } from "@/components/ui/button";
import { bookingStore } from "@/data/booking-store";
import {
  BookingBoard,
  type BoardQuery,
} from "@/features/booking/booking-board";
import { movable } from "@/features/booking/service";
import { readVisitorId } from "@/features/booking/visitor";

export const metadata: Metadata = {
  title: "Move your booking",
  robots: { index: false },
};

const hero = (
  <PageHero
    compact
    eyebrow="Online booking, demo"
    title="Move your booking"
    summary="One move per booking, up to 24 hours before it."
  />
);

async function Board({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<BoardQuery>;
}) {
  const { reference } = await params;
  const visitorId = await readVisitorId();
  await io();
  const phone = bookingStore.customers.get(visitorId)?.phone;
  const move = movable(bookingStore, reference, phone, new Date());

  if (!move.ok) {
    return (
      <>
        {hero}
        <div className="mx-auto w-full max-w-xl px-4 py-10">
          <div className="rounded-xl border bg-card p-6">
            <h2 className="text-xl font-bold">This booking cannot be moved</h2>
            <p className="mt-2 text-muted-foreground">{move.error}</p>
            <Button asChild className="mt-4">
              <Link href="/bookings">My bookings</Link>
            </Button>
          </div>
        </div>
      </>
    );
  }

  return <BookingBoard query={await searchParams} moving={move.booking} />;
}

export default function Page({
  params,
  searchParams,
}: PageProps<"/book/reschedule/[reference]">) {
  return (
    <Suspense fallback={hero}>
      <Board params={params} searchParams={searchParams} />
    </Suspense>
  );
}
