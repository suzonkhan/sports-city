"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import type { Rates } from "@/data/rates";
import { saveRates } from "@/features/staff/admin-actions";
import * as schema from "@/features/staff/admin-schemas";
import { cn } from "@/lib/utils";

const standardRates = [
  { name: "futsal", label: "Futsal field", unit: "1.5 h slot" },
  { name: "footballDay", label: "Football, daytime", unit: "2.5 h slot" },
  { name: "footballFloodlit", label: "Football, floodlit", unit: "2.5 h slot" },
  { name: "padelIndoor", label: "Padel indoor", unit: "1.5 h slot" },
  { name: "padelOutdoor", label: "Padel outdoor", unit: "1.5 h slot" },
  { name: "badminton", label: "Badminton court", unit: "1 h slot" },
  { name: "squash", label: "Squash court", unit: "1 h slot" },
  { name: "swimming", label: "Swimming, adult", unit: "Per person, 1 h" },
  { name: "swimmingKid", label: "Swimming, kid", unit: "Per person, 1 h" },
  {
    name: "swimmingFamily",
    label: "Swimming, family pass",
    unit: "2 adults, 2 kids, 1 h",
  },
  { name: "cricketIndoor", label: "Cricket indoor net", unit: "1 h slot" },
  { name: "cricketOutdoor", label: "Cricket outdoor net", unit: "1 h slot" },
  { name: "cricketConcrete", label: "Cricket concrete net", unit: "1 h slot" },
  {
    name: "stadiumSession",
    label: "Anvir Cricket Stadium",
    unit: "Per session",
  },
  { name: "racket", label: "Padel racket rental", unit: "Per slot" },
] as const;

const basketballCourts = [
  { key: "basketballFull", label: "Full court" },
  { key: "basketballHalf", label: "Half court" },
] as const;

const basketballBands = [
  { key: "weekday.offPeak", label: "Weekday before 5 PM" },
  { key: "weekday.peak", label: "Weekday from 5 PM" },
  { key: "weekend.offPeak", label: "Weekend before 5 PM" },
  { key: "weekend.peak", label: "Weekend from 5 PM" },
] as const;

export function RatesForm({ rates }: { rates: Rates }) {
  const [saved, setSaved] = useState(false);
  const form = useForm({
    resolver: zodResolver(schema.rates),
    defaultValues: rates,
  });
  const { errors, isSubmitting } = form.formState;
  const invalid = Object.keys(errors).some((key) => key !== "root");

  const inputClass =
    "tnum h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-3 text-right text-sm font-semibold text-admin-ink aria-invalid:border-destructive";

  return (
    <form
      noValidate
      aria-label="Court prices"
      className="space-y-5"
      onChange={() => setSaved(false)}
      onSubmit={form.handleSubmit(async (values) => {
        const result = await saveRates(values);
        if ("error" in result) {
          form.setError("root", { message: result.error });
        } else {
          setSaved(true);
        }
      })}
    >
      {/* Standard flat rates */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {standardRates.map(({ name, label, unit }) => {
          const id = `rate-${name}`;
          const hasError = Boolean(
            form.getFieldState(name, form.formState).error,
          );
          return (
            <div
              key={name}
              className="rounded-xl border border-admin-line/80 bg-admin-surface-2/45 p-3"
            >
              <label htmlFor={id} className="block text-sm font-semibold">
                {label}
              </label>
              <p className="mb-2 text-xs text-admin-muted">{unit}</p>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs font-medium text-admin-muted"
                >
                  BDT
                </span>
                <input
                  id={id}
                  {...form.register(name, { valueAsNumber: true })}
                  type="number"
                  min={1}
                  aria-invalid={hasError}
                  className={cn(inputClass, "pl-11")}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Basketball banded matrix */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold">Basketball (1 h slot, BDT)</h3>
          <p className="text-xs text-admin-muted">
            Peak starts 5 PM · Weekends &amp; holidays
          </p>
        </div>
        <div className="scroll-thin overflow-x-auto rounded-xl border border-admin-line/80">
          <table className="w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr className="bg-admin-surface-2/60 text-xs font-semibold text-admin-muted">
                <th
                  scope="col"
                  className="border-b border-admin-line px-3 py-2 text-left"
                >
                  Court
                </th>
                {basketballBands.map((band) => (
                  <th
                    key={band.key}
                    scope="col"
                    className="border-b border-admin-line px-3 py-2 text-right whitespace-nowrap"
                  >
                    {band.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {basketballCourts.map((court, rowIndex) => (
                <tr key={court.key}>
                  <th
                    scope="row"
                    className={cn(
                      "px-3 py-2.5 text-left text-sm font-semibold whitespace-nowrap",
                      rowIndex === 0 && "border-b border-admin-line/70",
                    )}
                  >
                    {court.label}
                  </th>
                  {basketballBands.map((band) => {
                    const path = `${court.key}.${band.key}` as const;
                    const hasError = Boolean(
                      form.getFieldState(path, form.formState).error,
                    );
                    return (
                      <td
                        key={path}
                        className={cn(
                          "px-2.5 py-2",
                          rowIndex === 0 && "border-b border-admin-line/70",
                        )}
                      >
                        <input
                          {...form.register(path, { valueAsNumber: true })}
                          type="number"
                          min={1}
                          aria-label={`Basketball ${court.label}, ${band.label}`}
                          aria-invalid={hasError}
                          className={cn(inputClass, "min-w-24")}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Save bar */}
      <div className="flex flex-wrap items-center gap-3 border-t border-admin-line/70 pt-4">
        <Button type="submit" disabled={isSubmitting}>
          Save prices
        </Button>
        {(invalid || errors.root) && (
          <p role="alert" className="text-sm text-destructive">
            {errors.root?.message ?? "Enter whole taka for the marked prices."}
          </p>
        )}
        {saved && !invalid && !errors.root && (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 rounded-md bg-status-paid-bg px-2.5 py-1 text-xs font-semibold text-status-paid"
          >
            <Check size={13} aria-hidden="true" />
            Prices saved.
          </p>
        )}
      </div>
    </form>
  );
}
