import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { bookableDates } from "@/features/booking/rules";
import { LookupForm } from "@/features/staff/lookup-form";
import { currentStaff } from "@/features/staff/session";

export const metadata: Metadata = { title: "Find a booking" };

async function Lookup() {
  const staff = await currentStaff();
  if (!staff) redirect("/staff/sign-in");
  return (
    <LookupForm
      moveDates={staff.role === "admin" ? bookableDates(new Date()) : undefined}
    />
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-4 text-2xl font-bold">Find a booking</h1>
      <Suspense fallback={<p role="status">Loading…</p>}>
        <Lookup />
      </Suspense>
    </div>
  );
}
