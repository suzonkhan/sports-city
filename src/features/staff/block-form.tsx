"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { bookableSports, units } from "@/data/units";
import { CLOSES, formatTime, OPENS } from "@/features/booking/rules";
import { addBlock } from "@/features/staff/admin-actions";
import * as schema from "@/features/staff/admin-schemas";
import { field } from "@/features/staff/ui";

/** Every half hour, which meets every sport's slot times. */
const times = Array.from(
  { length: (CLOSES - OPENS) / 30 + 1 },
  (_, i) => OPENS + i * 30,
);

export function BlockForm({ today }: { today: string }) {
  const [added, setAdded] = useState(false);
  const form = useForm({
    resolver: zodResolver(schema.block),
    defaultValues: {
      sport: bookableSports[0].id,
      unitId: "",
      date: today,
      from: OPENS,
      to: CLOSES,
      reason: "",
    },
  });
  const { errors, isSubmitting } = form.formState;
  const sport = useWatch({ control: form.control, name: "sport" });
  const problem =
    errors.date?.message ?? errors.reason?.message ?? errors.root?.message;

  return (
    <form
      noValidate
      aria-label="Block time"
      className="grid gap-3 sm:grid-cols-3"
      onSubmit={form.handleSubmit(async (values) => {
        setAdded(false);
        const result = await addBlock(values);
        if ("error" in result) {
          form.setError("root", { message: result.error });
        } else {
          setAdded(true);
          form.resetField("reason");
        }
      })}
    >
      <label className="block text-sm font-semibold">
        Sport
        <select
          {...form.register("sport", {
            onChange: () => form.setValue("unitId", ""),
          })}
          className={field}
        >
          {bookableSports.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-semibold">
        Court
        <select {...form.register("unitId")} className={field}>
          <option value="">All courts</option>
          {units
            .filter((unit) => unit.sport === sport)
            .map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
        </select>
      </label>
      <label className="block text-sm font-semibold">
        Date
        <input
          {...form.register("date")}
          type="date"
          min={today}
          className={field}
        />
      </label>
      {(["from", "to"] as const).map((key) => (
        <label key={key} className="block text-sm font-semibold">
          {key === "from" ? "From" : "Until"}
          <select
            {...form.register(key, { valueAsNumber: true })}
            className={field}
          >
            {times.map((time) => (
              <option key={time} value={time}>
                {formatTime(time)}
              </option>
            ))}
          </select>
        </label>
      ))}
      <label className="block text-sm font-semibold">
        Reason, staff only
        <input {...form.register("reason")} className={field} />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
        <Button type="submit" disabled={isSubmitting}>
          Block time
        </Button>
        {problem && (
          <p role="alert" className="text-sm text-destructive">
            {problem}
          </p>
        )}
        {added && !problem && (
          <p role="status" className="text-sm">
            Blocked.
          </p>
        )}
      </div>
    </form>
  );
}
