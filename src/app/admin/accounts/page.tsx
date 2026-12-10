import type { Metadata } from "next";
import { Suspense } from "react";

import { bookingStore } from "@/data/booking-store";
import { AdminTopbar } from "@/features/admin/topbar";
import { ActionButton } from "@/features/staff/action-button";
import { StaffForm } from "@/features/staff/add-forms";
import { setStaffActive } from "@/features/staff/admin-actions";
import { requireAdmin } from "@/features/staff/session";
import { panel } from "@/features/staff/ui";

export const metadata: Metadata = { title: "Admin accounts" };

async function Accounts() {
  const admin = await requireAdmin();

  return (
    <>
      <AdminTopbar
        title="Admin accounts"
        subtitle="Manage front desk and admin access"
        staffName={admin.name}
        role={admin.role}
      />
      <div className="space-y-4">
        <p className="rounded-2xl border border-dashed border-admin-line bg-admin-surface/60 p-4 text-sm text-admin-muted">
          Demo accounts. One shared passcode opens any of them, including admin,
          and account names show on the sign-in page. Do not enter real names.
        </p>
        <section aria-label="Add an account" className={panel}>
          <StaffForm />
        </section>
        <ul className={`${panel} divide-y divide-admin-line/70`}>
          {bookingStore.staff.map((account) => (
            <li
              key={account.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <p className="text-sm">
                <strong>{account.name}</strong>
                <span className="block text-admin-muted">
                  {account.role === "admin" ? "Admin" : "Front desk"}
                  {!account.active && ", switched off"}
                </span>
              </p>
              {account.id === admin.id ? (
                <span className="text-sm text-admin-muted">You</span>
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
    </>
  );
}

export default function Page() {
  return (
    <div className="rise">
      <Suspense fallback={<p role="status">Loading…</p>}>
        <Accounts />
      </Suspense>
    </div>
  );
}
