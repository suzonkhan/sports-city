"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import type { Rates } from "@/data/rates";
import { saveRates } from "@/features/staff/admin-actions";
import * as schema from "@/features/staff/admin-schemas";
import { field } from "@/features/staff/ui";

const simple = [
  ["futsal", "Futsal field"],
  ["footballDay", "Football, daytime"],
  ["footballFloodlit", "Football, floodlit"],
  ["padelIndoor", "Padel indoor"],
  ["padelOutdoor", "Padel outdoor"],
  ["badminton", "Badminton court"],
  ["squash", "Squash court"],
  ["racket", "Padel racket rental"],
] as const;

const courts = [
  ["basketballFull", "Basketball, full court"],
  ["basketballHalf", "Basketball, half court"],
] as const;

const bands = [
  ["weekday.offPeak", "Weekday, before 5 PM"],
  ["weekday.peak", "Weekday, from 5 PM"],
  ["weekend.offPeak", "Weekend, before 5 PM"],
  ["weekend.peak", "Weekend, from 5 PM"],
] as const;

export function RatesForm({ rates }: { rates: Rates }) {
  const [saved, setSaved] = useState(false);
  const form = useForm({
    resolver: zodResolver(schema.rates),
    defaultValues: rates,
  });
  const { errors, isSubmitting } = form.formState;
  const invalid = Object.keys(errors).some((key) => key !== "root");

  const input = (name: Parameters<typeof form.register>[0], label: string) => (
    <label key={name} className="block text-sm font-semibold">
      {label}
      <input
        {...form.register(name, { valueAsNumber: true })}
        type="number"
        min={1}
        aria-invalid={Boolean(form.getFieldState(name, form.formState).error)}
        className={field}
      />
    </label>
  );

  return (
    <form
      noValidate
      aria-label="Court prices"
      className="space-y-4"
      onChange={() => setSaved(false)}
      onSubmit={form.handleSubmit(async (values) => {
        const result = await saveRates(values);
        if ("error" in result) {
          form.setError("root", { message: result.error });
        } else setSaved(true);
      })}
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {simple.map(([name, label]) => input(name, label))}
      </div>
      {courts.map(([court, title]) => (
        <fieldset key={court}>
          <legend className="mb-2 font-bold">{title}</legend>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {bands.map(([band, label]) => input(`${court}.${band}`, label))}
          </div>
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isSubmitting}>
          Save prices
        </Button>
        {(invalid || errors.root) && (
          <p role="alert" className="text-sm text-destructive">
            {errors.root?.message ?? "Enter whole taka for the marked prices."}
          </p>
        )}
        {saved && (
          <p role="status" className="text-sm">
            Prices saved.
          </p>
        )}
      </div>
    </form>
  );
}
