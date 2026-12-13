import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { bookingStore } from "@/data/booking-store";
import { buildVenue3DSnapshot } from "@/features/admin/venue-data";
import { Venue3DView } from "@/features/admin/venue-3d-view";
import { ensureDemoSchedule } from "@/features/staff/demo-seed";
import { currentStaff } from "@/features/staff/session";

export const metadata: Metadata = { title: "3D Live View" };

type Query = { date?: string | string[] };

async function LiveVenue({ searchParams }: { searchParams: Promise<Query> }) {
  const staff = await currentStaff();
  if (!staff) redirect("/admin/sign-in");
  const query = await searchParams;
  const requestedDate = Array.isArray(query.date) ? query.date[0] : query.date;
  const now = new Date();
  ensureDemoSchedule(bookingStore, now);

  const snapshot = buildVenue3DSnapshot(
    bookingStore,
    requestedDate,
    staff.role === "admin",
    now,
  );

  return (
    <Venue3DView
      key={snapshot.date}
      snapshot={snapshot}
      staffName={staff.name}
      role={staff.role}
    />
  );
}

export default function Page({ searchParams }: PageProps<"/admin/venue">) {
  return (
    <div className="rise">
      <Suspense fallback={<p role="status">Loading 3D venue…</p>}>
        <LiveVenue searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
