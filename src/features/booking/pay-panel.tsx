"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { payDemo, signOut } from "@/features/booking/actions";
import { formatBdt } from "@/lib/format";

/** Demo payment. Never add card or wallet fields here. */
export function PayPanel({
  holdId,
  total,
  name,
}: {
  holdId: string;
  total: number;
  name: string;
}) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      <p className="text-sm">
        Booking as <strong>{name}</strong>.{" "}
        <Button
          variant="link"
          className="h-auto p-0"
          onClick={() => startTransition(() => signOut())}
        >
          Not you?
        </Button>
      </p>
      <p className="rounded-lg border border-dashed p-3 text-sm">
        Demo payment. No money is taken, and you will not be asked for card or
        wallet details.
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
            const result = await payDemo(holdId, total);
            if (result) setError(result.error);
          })
        }
      >
        {pending
          ? "Confirming…"
          : total === 0
            ? "Confirm new time"
            : `Pay ${formatBdt(total)} (demo)`}
      </Button>
    </div>
  );
}
