import type { Metadata } from "next";
import { Suspense } from "react";

import { bookingStore } from "@/data/booking-store";
import { AdminCard } from "@/features/admin/primitives";
import { AdminTopbar } from "@/features/admin/topbar";
import { formatDay, venueClock } from "@/features/booking/rules";
import { ActionButton } from "@/features/staff/action-button";
import { HolidayForm } from "@/features/staff/add-forms";
import { removeHoliday } from "@/features/staff/admin-actions";
import { RatesForm } from "@/features/staff/rates-form";
import { requireAdmin } from "@/features/staff/session";

export const metadata: Metadata = { title: "Prices and holidays" };

async function Prices() {
  const admin = await requireAdmin();
  const { rates, holidays } = bookingStore.venue;

  return (
    <>
      <AdminTopbar
        title="Prices and holidays"
        subtitle="Manage per-slot court rates and holiday pricing dates"
        staffName={admin.name}
        role={admin.role}
      />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-3.5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <AdminCard lift={false} className="min-w-0 space-y-4">
          <div>
            <h2 className="text-base font-semibold">Court prices</h2>
            <p className="mt-0.5 text-xs text-admin-muted">
              New prices apply immediately. Existing bookings keep their paid
              rate.
            </p>
          </div>
          <RatesForm rates={rates} />
        </AdminCard>

        <AdminCard lift={false} className="space-y-4">
          <div>
            <h2 className="text-base font-semibold">Holidays</h2>
            <p className="mt-0.5 text-xs text-admin-muted">
              Listed dates are charged at weekend prices.
            </p>
          </div>
          <HolidayForm today={venueClock(new Date()).date} />
          {holidays.length === 0 ? (
            <p className="rounded-lg border border-dashed border-admin-line px-3 py-4 text-center text-xs text-admin-muted">
              No holidays listed.
            </p>
          ) : (
            <ul className="divide-y divide-admin-line/70 border-t border-admin-line/70">
              {holidays.map((date) => (
                <li
                  key={date}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <span className="tnum text-sm font-semibold">
                    {formatDay(date)} {date.slice(0, 4)}
                  </span>
                  <ActionButton
                    action={removeHoliday}
                    input={{ date }}
                    label={`Remove holiday ${formatDay(date)}`}
                  >
                    Remove
                  </ActionButton>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>
      </div>
    </>
  );
}

export default function Page() {
  return (
    <div className="rise">
      <Suspense fallback={<p role="status">Loading…</p>}>
        <Prices />
      </Suspense>
    </div>
  );
}
