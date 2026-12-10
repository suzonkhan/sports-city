import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { bookingStore } from "@/data/booking-store";
import { buildDashboardSnapshot } from "@/features/admin/dashboard-data";
import { DashboardView } from "@/features/admin/dashboard-view";
import { ensureDemoSchedule } from "@/features/staff/demo-seed";
import { currentStaff } from "@/features/staff/session";

export const metadata: Metadata = { title: "Admin dashboard" };

async function Overview() {
  const staff = await currentStaff();
  if (!staff) redirect("/admin/sign-in");
  const now = new Date();
  ensureDemoSchedule(bookingStore, now);
  const snapshot = buildDashboardSnapshot(bookingStore, now);
  return (
    <DashboardView data={snapshot} staffName={staff.name} role={staff.role} />
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading dashboard…</p>}>
      <Overview />
    </Suspense>
  );
}
