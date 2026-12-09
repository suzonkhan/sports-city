import type { Metadata } from "next";
import { Suspense } from "react";

import { bookingStore } from "@/data/booking-store";
import { ActionButton } from "@/features/staff/action-button";
import { StaffForm } from "@/features/staff/add-forms";
import { setStaffActive } from "@/features/staff/admin-actions";
import { requireAdmin } from "@/features/staff/session";
import { panel } from "@/features/staff/ui";

export const metadata: Metadata = { title: "Staff accounts" };

async function Accounts() {
  const admin = await requireAdmin();

  return (
    <div className="space-y-4">
      <p className="rounded-lg border border-dashed p-3 text-sm">
        Demo accounts. One shared passcode opens any of them, including admin,
        and account names show on the sign-in page. Do not enter real names.
      </p>
      <section aria-label="Add an account" className={panel}>
        <StaffForm />
      </section>
      <ul className={`${panel} divide-y`}>
        {bookingStore.staff.map((account) => (
          <li
            key={account.id}
            className="flex items-center justify-between gap-3 py-2"
          >
            <p className="text-sm">
              <strong>{account.name}</strong>
              <span className="block text-muted-foreground">
                {account.role === "admin" ? "Admin" : "Front desk"}
                {!account.active && ", switched off"}
              </span>
            </p>
            {account.id === admin.id ? (
              <span className="text-sm text-muted-foreground">You</span>
            ) : (
              <ActionButton
                action={setStaffActive}
                input={{ staffId: account.id, active: !account.active }}
                label={`${account.active ? "Switch off" : "Switch on"} ${account.name}`}
              >
                {account.active ? "Switch off" : "Switch on"}
              </ActionButton>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-4 text-2xl font-bold">Staff accounts</h1>
      <Suspense fallback={<p role="status">Loading…</p>}>
        <Accounts />
      </Suspense>
    </div>
  );
}
