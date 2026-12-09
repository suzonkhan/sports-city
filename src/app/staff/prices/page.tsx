import type { Metadata } from "next";
import { Suspense } from "react";

import { bookingStore } from "@/data/booking-store";
import { formatDay, venueClock } from "@/features/booking/rules";
import { ActionButton } from "@/features/staff/action-button";
import { HolidayForm } from "@/features/staff/add-forms";
import { removeHoliday } from "@/features/staff/admin-actions";
import { RatesForm } from "@/features/staff/rates-form";
import { requireAdmin } from "@/features/staff/session";
import { panel } from "@/features/staff/ui";

export const metadata: Metadata = { title: "Prices and holidays" };

async function Prices() {
  await requireAdmin();
  const { rates, holidays } = bookingStore.venue;

  return (
    <div className="space-y-6">
      <section aria-labelledby="rates" className={panel}>
        <h2 id="rates" className="mb-1 text-lg font-bold">
          Court prices, BDT per slot
        </h2>
        <p className="mb-3 text-sm text-muted-foreground">
          New prices apply from now. Bookings already paid keep theirs.
        </p>
        <RatesForm rates={rates} />
      </section>

      <section aria-labelledby="holidays" className={panel}>
        <h2 id="holidays" className="mb-1 text-lg font-bold">
          Holidays
        </h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Charged at weekend prices.
        </p>
        <HolidayForm today={venueClock(new Date()).date} />
        {holidays.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">None listed.</p>
        ) : (
          <ul className="mt-3 divide-y">
            {holidays.map((date) => (
              <li
                key={date}
                className="flex items-center justify-between gap-3 py-2"
              >
                <span className="text-sm font-semibold">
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
      </section>
    </div>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-4 text-2xl font-bold">Prices and holidays</h1>
      <Suspense fallback={<p role="status">Loading…</p>}>
        <Prices />
      </Suspense>
    </div>
  );
}
