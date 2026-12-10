"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

import type { BookingView } from "@/features/staff/service";
import { formatBdt } from "@/lib/format";

/** Key-value rows used inside the admin slot and booking drawers. */
export function InfoRows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="space-y-2 text-sm">
      {rows.map(([label, value], index) => (
        <div key={`${label}-${index}`} className="flex justify-between gap-4">
          <dt className="text-admin-muted">{label}</dt>
          <dd className="text-right font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Reference badge with one-click copy inside the drawer. */
export function CopyRefBar({ reference }: { reference: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="mt-3 flex items-center justify-between gap-2 border-t border-admin-line/70 pt-3">
      <span className="tnum text-xs font-semibold text-admin-muted">
        Ref {reference}
      </span>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(reference).catch(() => {});
          setCopied(true);
        }}
        className="inline-flex items-center gap-1.5 rounded-md border border-admin-line bg-admin-surface px-2.5 py-1 text-xs font-semibold text-admin-ink transition hover:bg-admin-surface-2"
      >
        {copied ? (
          <>
            <Check size={12} aria-hidden="true" />
            Copied
          </>
        ) : (
          <>
            <Copy size={12} aria-hidden="true" />
            Copy ref
          </>
        )}
      </button>
    </div>
  );
}

/** Payment breakdown rows for a booking record. */
export function bookingPaymentRows(
  booking: BookingView,
  racketRate: number,
  slotRate?: number,
): [string, string][] {
  return [
    ["Status", booking.cancelled ? "Cancelled" : "Paid in full"],
    [
      "Method",
      booking.takenBy
        ? `Cash at desk, taken by ${booking.takenBy}`
        : "Online (demo payment)",
    ],
    ...(slotRate !== undefined
      ? ([["Slot rate", formatBdt(slotRate)]] as [string, string][])
      : []),
    ...(booking.rackets
      ? ([["Rackets", `${booking.rackets} × ${formatBdt(racketRate)}`]] as [
          string,
          string,
        ][])
      : []),
    ...(booking.addOns.length
      ? ([["Gear", booking.addOns.join(", ")]] as [string, string][])
      : []),
    ["Total paid", formatBdt(booking.total)],
    ...(booking.cancelled
      ? ([["Refund", formatBdt(booking.cancelled.refund)]] as [
          string,
          string,
        ][])
      : []),
    ["Reference", booking.reference],
  ];
}
