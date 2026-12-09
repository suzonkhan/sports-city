import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";

import { bookingStore } from "@/data/booking-store";
import { StaffSignInForm } from "@/features/staff/sign-in-form";

export const metadata: Metadata = { title: "Staff sign-in" };

async function Form() {
  // Accounts can change while the server runs.
  await io();
  const accounts = bookingStore.staff
    .filter((account) => account.active)
    .map(({ id, name }) => ({ id, name }));
  return <StaffSignInForm accounts={accounts} />;
}

export default function Page() {
  return (
    <div className="mx-auto mt-10 max-w-sm rounded-xl border bg-card p-6">
      <h1 className="mb-4 text-2xl font-bold">Staff sign-in</h1>
      <Suspense fallback={<p role="status">Loading…</p>}>
        <Form />
      </Suspense>
    </div>
  );
}
