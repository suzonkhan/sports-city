import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHero } from "@/components/shared/page-hero";
import { MyBookings } from "@/features/booking/my-bookings";

export const metadata: Metadata = {
  title: "My bookings",
  robots: { index: false },
};

export default function Page() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Online booking, demo"
        title="My bookings"
        summary="See your slots and move one to another time."
      />
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <Suspense fallback={<p role="status">Loading your bookings…</p>}>
          <MyBookings />
        </Suspense>
      </div>
    </>
  );
}
