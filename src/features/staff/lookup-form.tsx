"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { searchBookings } from "@/features/staff/actions";
import { BookingAdmin } from "@/features/staff/booking-admin";
import { BookingDetails } from "@/features/staff/booking-details";
import { searchSchema } from "@/features/staff/schemas";
import type { BookingView } from "@/features/staff/service";

export function LookupForm({
  moveDates,
}: {
  /** Given to admins only, who may move and cancel. */
  moveDates?: string[];
}) {
  const [found, setFound] = useState<BookingView[]>();
  const [notice, setNotice] = useState<string>();
  const form = useForm({ resolver: zodResolver(searchSchema) });
  const { errors, isSubmitting } = form.formState;
  const problem = errors.query?.message ?? errors.root?.message;

  const search = form.handleSubmit(async (values) => {
    const result = await searchBookings(values);
    if ("found" in result) setFound(result.found);
    else form.setError("root", { message: result.error });
  });

  return (
    <div className="space-y-4">
      <form
        noValidate
        role="search"
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          setNotice(undefined);
          return search(event);
        }}
      >
        <label className="block min-w-64 flex-1 text-sm font-semibold">
          Name, mobile number or reference
          <input
            {...form.register("query")}
            autoComplete="off"
            aria-invalid={Boolean(problem)}
            aria-describedby={problem ? "query-problem" : undefined}
            className="mt-1 h-11 w-full rounded-sm border border-admin-line bg-admin-surface px-3 text-admin-ink aria-invalid:border-destructive"
          />
        </label>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          Search
        </Button>
      </form>
      {problem && (
        <p id="query-problem" role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
      <div aria-live="polite">
        {notice && <p className="mb-3 font-semibold">{notice}</p>}
        {found && (
          <>
            <p className="mb-3 text-sm text-admin-muted">
              {found.length === 0
                ? "No bookings match."
                : `${found.length} found, newest first.`}
            </p>
            <ul className="grid gap-3 md:grid-cols-2">
              {found.map((booking) => (
                <li
                  key={booking.reference}
                  className="rounded-admin-card border border-admin-line/80 bg-admin-surface p-5 shadow-admin-card"
                >
                  <BookingDetails booking={booking} />
                  {moveDates && (
                    <BookingAdmin
                      booking={booking}
                      dates={moveDates}
                      onDone={(message) => {
                        setNotice(message);
                        return search();
                      }}
                    />
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
