"use client";

import { useMemo, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import type { Match, StadiumSlotId } from "@/data/stadium";
import { payStadiumHold } from "@/features/stadium/actions";
import {
  amountAtBooking,
  DEFAULT_THRESHOLD_HOURS,
  matchesProblem,
  planKindFor,
  schedule,
  slotsClash,
  totalOf,
} from "@/features/stadium/policy";
import { ScheduleTable } from "@/features/stadium/schedule-table";
import { formatBdt } from "@/lib/format";

/** The held session is day 1; choose how many days, see what to pay. */
export function StadiumCheckout({
  holdId,
  matches,
  nowMs,
  price,
  taken,
  customerName,
  signIn,
}: {
  holdId: string;
  /** The days chosen, each with its session. */
  matches: Match[];
  nowMs: number;
  /** BDT per session, from the admin rates. */
  price: number;
  /** Sessions already booked, by date. */
  taken: Record<string, StadiumSlotId[]>;
  customerName?: string;
  /** Shown instead of the pay button until the visitor has signed in. */
  signIn: React.ReactNode;
}) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const preview = useMemo(() => {
    const now = new Date(nowMs);
    const days = matches.length;
    const clashing = matches.some((m) =>
      (taken[m.date] ?? []).some((id) =>
        slotsClash(m, { date: m.date, slotId: id }),
      ),
    );
    const plan = {
      matches,
      pricePerMatch: price,
      kind: planKindFor(days),
      thresholdHours: DEFAULT_THRESHOLD_HOURS,
      createdAt: nowMs,
      payments: [],
      refunds: [],
    };
    return {
      matches,
      problem:
        matchesProblem(matches, now) ??
        (clashing
          ? "One of those days has just been taken. Go back and choose again."
          : null),
      items: schedule(plan, now),
      total: totalOf(plan),
      now: amountAtBooking(plan),
    };
  }, [matches, taken, nowMs, price]);
  const days = matches.length;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {days < 4
          ? "Under 4 days: pay 50% now and the rest 48 hours before the first match."
          : "4 days or more: pay the first 2 days now, then one more day before each next match."}
      </p>
      <p className="text-sm">
        Total <strong>{formatBdt(preview.total)}</strong>
      </p>
      {preview.problem ? (
        <p role="alert" className="text-sm text-destructive">
          {preview.problem}
        </p>
      ) : (
        <>
          <ScheduleTable items={preview.items} createdAt={nowMs} />
          <p className="text-sm text-muted-foreground">
            Each later payment is due 48 hours before its match. If it is late,
            we email a reminder every 8 hours. You can cancel or move a day up
            to 48 hours before it.
          </p>
          {customerName ? (
            <div className="space-y-3 border-t pt-4">
              <p className="rounded-lg border border-dashed p-3 text-sm">
                Demo payment. No money is taken, and you will not be asked for
                card or wallet details. Booking as{" "}
                <strong>{customerName}</strong>.
              </p>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <Button
                size="lg"
                disabled={pending}
                className="w-full rounded-full bg-electric text-electric-foreground hover:bg-electric-hover"
                onClick={() =>
                  startTransition(async () => {
                    const result = await payStadiumHold({
                      holdId,
                      shown: preview.now,
                    });
                    if (result) setError(result.error);
                  })
                }
              >
                {pending
                  ? "Confirming…"
                  : `Pay ${formatBdt(preview.now)} now (demo)`}
              </Button>
            </div>
          ) : (
            <div className="border-t pt-4">{signIn}</div>
          )}
        </>
      )}
    </div>
  );
}
