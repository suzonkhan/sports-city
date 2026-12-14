"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { setStadiumThreshold } from "@/features/staff/admin-actions";
import { field } from "@/features/staff/ui";

/** Admin: hours before each match that its payment is due. */
export function ThresholdForm({
  reference,
  hours,
}: {
  reference: string;
  hours: number;
}) {
  const [value, setValue] = useState(String(hours));
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  return (
    <form
      className="flex flex-wrap items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        start(async () => {
          const result = await setStadiumThreshold({
            reference,
            hours: Number(value),
          });
          setError("error" in result ? result.error : undefined);
        });
      }}
    >
      <label className="text-sm font-semibold">
        Payment due (hours before match)
        <input
          type="number"
          min={1}
          max={336}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={`${field} w-28`}
        />
      </label>
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        Save
      </Button>
      {error && (
        <span role="alert" className="text-sm text-destructive">
          {error}
        </span>
      )}
    </form>
  );
}
