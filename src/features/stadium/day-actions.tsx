"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { stadiumSlots, type StadiumSlotId } from "@/data/stadium";
import { formatDay } from "@/features/booking/rules";
import { cancelDay, moveDay, payInstalment } from "@/features/stadium/actions";
import { formatBdt } from "@/lib/format";

const field =
  "mt-1 h-10 w-full rounded-sm border border-input bg-background px-3";

function useRun() {
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const run = (
    action: () => Promise<{ error: string } | { ok: true } | undefined>,
  ) =>
    start(async () => {
      const result = await action();
      setError(result && "error" in result ? result.error : undefined);
    });
  return { error, pending, run };
}

const Problem = ({ message }: { message?: string }) =>
  message ? (
    <p role="alert" className="text-sm text-destructive">
      {message}
    </p>
  ) : null;

/** Pays the next instalment. Demo: no money moves. */
export function PayNextButton({
  reference,
  amount,
  label,
}: {
  reference: string;
  amount: number;
  label: string;
}) {
  const { error, pending, run } = useRun();
  return (
    <div className="space-y-2">
      <Problem message={error} />
      <Button
        disabled={pending}
        className="rounded-full bg-electric text-electric-foreground hover:bg-electric-hover"
        onClick={() => run(() => payInstalment({ reference, shown: amount }))}
      >
        {pending ? "Paying…" : `Pay ${formatBdt(amount)} for ${label} (demo)`}
      </Button>
    </div>
  );
}

/** Move or cancel one day. The server refuses inside 48 hours. */
export function DayActions({
  reference,
  index,
  dates,
  current,
  allowed,
}: {
  reference: string;
  index: number;
  dates: string[];
  current: { date: string; slotId: StadiumSlotId };
  /** False inside the 48 hour notice. */
  allowed: boolean;
}) {
  const [open, setOpen] = useState<"move" | "cancel">();
  const [date, setDate] = useState(current.date);
  const [slotId, setSlotId] = useState(current.slotId);
  const { error, pending, run } = useRun();

  if (!allowed) {
    return (
      <p className="text-sm text-muted-foreground">
        Locked: less than 48 hours to go.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {(["move", "cancel"] as const).map((item) => (
          <Button
            key={item}
            variant="outline"
            size="sm"
            aria-expanded={open === item}
            onClick={() => setOpen(open === item ? undefined : item)}
          >
            {item === "move" ? "Move day" : "Cancel day"}
          </Button>
        ))}
      </div>
      {open === "move" && (
        <div className="space-y-2">
          <label className="block text-sm font-semibold">
            New date
            <select
              className={field}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            >
              {dates.map((d) => (
                <option key={d} value={d}>
                  {formatDay(d)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            New session
            <select
              className={field}
              value={slotId}
              onChange={(e) => setSlotId(e.target.value as StadiumSlotId)}
            >
              {stadiumSlots.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <Button
            disabled={pending}
            onClick={() =>
              run(() => moveDay({ reference, index, date, slotId }))
            }
          >
            Confirm move
          </Button>
        </div>
      )}
      {open === "cancel" && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Money paid beyond your new total is recorded to be given back.
          </p>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={() => run(() => cancelDay({ reference, index }))}
          >
            Confirm cancellation
          </Button>
        </div>
      )}
      <Problem message={error} />
    </div>
  );
}
