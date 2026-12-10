"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { units, type BookableSportId } from "@/data/units";
import { availableAddOns, MAX_RACKETS } from "@/features/booking/rules";
import { detailsSchema } from "@/features/booking/schemas";
import { bookWalkIn } from "@/features/staff/actions";
import { formatBdt } from "@/lib/format";

const field =
  "mt-1 h-10 w-full rounded-sm border border-admin-line bg-admin-surface px-3 text-admin-ink aria-invalid:border-destructive";

/** Cash is taken at the desk, then the slot is booked. */
export function WalkInForm({
  sport,
  slot,
  price,
  racketRate,
  onBooked,
}: {
  sport: BookableSportId;
  slot: { unitId: string; date: string; start: number };
  price: number;
  racketRate: number;
  onBooked: (result: { reference: string; total: number }) => void;
}) {
  const [rackets, setRackets] = useState(0);
  const [gear, setGear] = useState<string[]>([]);
  const form = useForm({ resolver: zodResolver(detailsSchema) });
  const { errors, isSubmitting } = form.formState;

  const area = units.find((u) => u.id === slot.unitId)?.area;
  const sportAddOns = availableAddOns(sport, area);
  const total =
    price +
    rackets * racketRate +
    sportAddOns
      .filter((item) => gear.includes(item.id))
      .reduce((sum, item) => sum + item.price, 0);

  return (
    <form
      noValidate
      className="space-y-3"
      onSubmit={form.handleSubmit(async (details) => {
        const result = await bookWalkIn({
          ...slot,
          ...details,
          rackets,
          addOns: gear,
          expected: total,
        });
        if ("reference" in result) onBooked(result);
        else form.setError("root", { message: result.error });
      })}
    >
      {(["name", "phone"] as const).map((key) => (
        <div key={key}>
          <label className="block text-sm font-semibold">
            {key === "name" ? "Customer name" : "Customer mobile"}
            <input
              {...form.register(key)}
              type={key === "phone" ? "tel" : "text"}
              autoComplete="off"
              aria-invalid={Boolean(errors[key])}
              aria-describedby={errors[key] ? `${key}-problem` : undefined}
              className={field}
            />
          </label>
          {errors[key] && (
            <p
              id={`${key}-problem`}
              role="alert"
              className="mt-1 text-sm text-destructive"
            >
              {errors[key].message}
            </p>
          )}
        </div>
      ))}
      {sport === "padel" && (
        <label className="block text-sm font-semibold">
          Rackets, {formatBdt(racketRate)} each
          <select
            value={rackets}
            onChange={(event) => setRackets(Number(event.target.value))}
            className={field}
          >
            {Array.from({ length: MAX_RACKETS + 1 }, (_, n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      )}
      {sportAddOns.length > 0 && (
        <fieldset className="space-y-1">
          <legend className="mb-1 text-sm font-semibold">Gear</legend>
          {sportAddOns.map((item) => (
            <label key={item.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={gear.includes(item.id)}
                onChange={(event) =>
                  setGear(
                    event.target.checked
                      ? [...gear, item.id]
                      : gear.filter((id) => id !== item.id),
                  )
                }
              />
              <span className="flex-1">{item.name}</span>
              <span className="tabular-nums">{formatBdt(item.price)}</span>
            </label>
          ))}
        </fieldset>
      )}
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full"
      >
        Take {formatBdt(total)} cash and book
      </Button>
    </form>
  );
}
