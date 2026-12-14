import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHero } from "@/components/shared/page-hero";
import { StadiumBookings } from "@/features/stadium/stadium-bookings";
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
        eyebrow="Member portal, demo"
        title="My bookings"
        summary="Manage your profile, digital Gate Passes, upcoming courts, and booking history."
      />
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-8">
        <Suspense fallback={<p role="status">Loading your bookings…</p>}>
          <MyBookings />
        </Suspense>
        <Suspense fallback={null}>
          <StadiumBookings />
        </Suspense>
      </div>
    </>
  );
}
