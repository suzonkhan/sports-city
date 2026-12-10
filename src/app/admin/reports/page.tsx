import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { bookingStore } from "@/data/booking-store";
import { AdminTopbar } from "@/features/admin/topbar";
import { addDays, DAYS_AHEAD, venueClock } from "@/features/booking/rules";
import { report, type ReportRow } from "@/features/staff/admin";
import { requireAdmin } from "@/features/staff/session";
import { field, panel } from "@/features/staff/ui";
import { formatBdt } from "@/lib/format";

export const metadata: Metadata = { title: "Reports" };

type Query = { from?: string | string[]; to?: string | string[] };

function Table({ title, rows }: { title: string; rows: ReportRow[] }) {
  return (
    <div
      className={`${panel} relative overflow-x-auto`}
      role="region"
      aria-label={title}
      tabIndex={0}
    >
      <table className="w-full text-sm">
        <caption className="mb-2 text-left text-lg font-bold">{title}</caption>
        <thead>
          <tr className="text-admin-muted">
            {["", "Bookings", "Cancelled", "Paid", "Refunded", "Net"].map(
              (head) => (
                <th
                  key={head}
                  scope="col"
                  className="p-2 text-right first:text-left"
                >
                  {head || <span className="sr-only">Group</span>}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-t border-admin-line/70">
              <th scope="row" className="p-2 text-left">
                {row.label}
              </th>
              {[
                row.bookings,
                row.cancelled,
                formatBdt(row.paid),
                formatBdt(row.refunded),
                formatBdt(row.net),
              ].map((value, index) => (
                <td key={index} className="tnum p-2 text-right tabular-nums">
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function Report({ searchParams }: { searchParams: Promise<Query> }) {
  const admin = await requireAdmin();
  const query = await searchParams;
  const today = venueClock(new Date()).date;
  const date = (value: unknown, fallback: string) =>
    z.iso.date().catch(fallback).parse(value);
  const from = date(query.from, addDays(today, -30));
  const to = date(query.to, addDays(today, DAYS_AHEAD));
  const result = report(bookingStore, from, to);

  return (
    <>
      <AdminTopbar
        title="Reports"
        subtitle="Demo money, counted by the day of play."
        staffName={admin.name}
        role={admin.role}
      />
      <div className="space-y-4">
        <Form
          action="/admin/reports"
          className={`${panel} flex flex-wrap items-end gap-3`}
        >
          {(
            [
              ["from", "From", from],
              ["to", "To", to],
            ] as const
          ).map(([name, label, value]) => (
            <label key={name} className="block text-sm font-semibold">
              {label}
              <input
                key={value}
                type="date"
                name={name}
                defaultValue={value}
                className={field}
              />
            </label>
          ))}
          <Button type="submit">Show</Button>
        </Form>

        {result.all.paid > 0 && (
          <div className="grid gap-4 sm:grid-cols-4">
            {[
              ["Active bookings", String(result.all.bookings)],
              ["Gross paid", formatBdt(result.all.paid)],
              ["Refunded", formatBdt(result.all.refunded)],
              ["Net revenue", formatBdt(result.all.net)],
            ].map(([label, val]) => (
              <div key={label} className={panel}>
                <div className="text-xs font-medium text-admin-muted">
                  {label}
                </div>
                <div className="tnum mt-2 text-2xl font-light">{val}</div>
              </div>
            ))}
          </div>
        )}

        {result.all.paid === 0 ? (
          <p className={panel}>
            {from > to
              ? "The first date is after the last."
              : "No bookings between those dates."}
          </p>
        ) : (
          <>
            <Table title="Total" rows={[result.all]} />
            <Table title="By sport" rows={result.bySport} />
            <Table title="Online and walk-in" rows={result.byChannel} />
            {result.byStaff.length > 0 && (
              <Table title="Cash by account" rows={result.byStaff} />
            )}
          </>
        )}
      </div>
    </>
  );
}

export default function Page({ searchParams }: PageProps<"/admin/reports">) {
  return (
    <div className="rise">
      <Suspense fallback={<p role="status">Loading…</p>}>
        <Report searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
