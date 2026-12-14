import type { Metadata } from "next";
import { Suspense } from "react";

import { bookingStore } from "@/data/booking-store";
import { STADIUM_NAME } from "@/data/stadium";
import { AdminTopbar } from "@/features/admin/topbar";
import { ActionButton } from "@/features/staff/action-button";
import { sendStadiumReminders } from "@/features/staff/admin-actions";
import { requireAdmin } from "@/features/staff/session";
import { panel } from "@/features/staff/ui";
import {
  paidOf,
  schedule,
  sortMatches,
  totalOf,
} from "@/features/stadium/policy";
import { ScheduleTable, matchLabel } from "@/features/stadium/schedule-table";
import { activeStadium, runReminders } from "@/features/stadium/service";
import { ThresholdForm } from "@/features/stadium/threshold-form";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = { title: STADIUM_NAME };

const stamp = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

async function Stadium() {
  const admin = await requireAdmin();
  const now = new Date();
  // Demo stand-in for a scheduler; production runs this on a timer.
  runReminders(bookingStore, now);
  const bookings = activeStadium(bookingStore).sort(
    (a, b) => b.createdAt - a.createdAt,
  );
  const { outbox } = bookingStore.stadium;

  return (
    <>
      <AdminTopbar
        title={STADIUM_NAME}
        subtitle="Multi-day bookings, payment deadlines and reminder emails"
        staffName={admin.name}
        role={admin.role}
      />
      <div className="space-y-6">
        <section aria-labelledby="bookings" className={panel}>
          <h2 id="bookings" className="mb-3 text-lg font-bold">
            Bookings
          </h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-admin-muted">No stadium bookings yet.</p>
          ) : (
            <ul className="divide-y divide-admin-line/70">
              {bookings.map((booking) => (
                <li key={booking.reference} className="space-y-3 py-4">
                  <p className="text-sm">
                    <strong>{booking.reference}</strong> ·{" "}
                    {booking.customer.name} · paid {formatBdt(paidOf(booking))}{" "}
                    of {formatBdt(totalOf(booking))}
                    <span className="block text-admin-muted">
                      {sortMatches(booking.matches).map(matchLabel).join("; ")}
                    </span>
                  </p>
                  <ScheduleTable
                    items={schedule(booking, now)}
                    createdAt={booking.createdAt}
                  />
                  <ThresholdForm
                    reference={booking.reference}
                    hours={booking.thresholdHours}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="mail" className={panel}>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="mail" className="text-lg font-bold">
              Email outbox (demo, nothing is sent)
            </h2>
            <ActionButton
              action={sendStadiumReminders}
              input={{}}
              label="Queue reminder emails now owed"
            >
              Check reminders
            </ActionButton>
          </div>
          {outbox.length === 0 ? (
            <p className="text-sm text-admin-muted">No emails yet.</p>
          ) : (
            <ul className="divide-y divide-admin-line/70">
              {outbox.slice(0, 30).map((mail) => (
                <li key={mail.id} className="py-2.5 text-sm">
                  <strong>{mail.subject}</strong>
                  <span className="block text-admin-muted">
                    {stamp.format(mail.at)} ·{" "}
                    {mail.to ?? "no email on file for this customer"}
                  </span>
                  <span className="block">{mail.body}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export default function Page() {
  return (
    <div className="rise">
      <Suspense fallback={<p role="status">Loading…</p>}>
        <Stadium />
      </Suspense>
    </div>
  );
}
