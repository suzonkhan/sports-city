"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";

/** One admin action, with its refusal shown beside it. */
export function ActionButton({
  action,
  input,
  label,
  children,
}: {
  action: (input: unknown) => Promise<{ error: string } | { ok: true }>;
  input: object;
  /** Says what it acts on, for screen readers. */
  label: string;
  children: string;
}) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  return (
    <span className="flex flex-col items-end gap-1">
      <Button
        variant="outline"
        size="sm"
        disabled={pending}
        aria-label={label}
        onClick={() =>
          startTransition(async () => {
            const result = await action(input);
            setError("error" in result ? result.error : undefined);
          })
        }
      >
        {children}
      </Button>
      {error && (
        <span role="alert" className="text-sm text-destructive">
          {error}
        </span>
      )}
    </span>
  );
}
