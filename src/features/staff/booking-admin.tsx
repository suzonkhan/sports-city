"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { units } from "@/data/units";
import { formatDay, formatTime, slotStarts } from "@/features/booking/rules";
import { cancelBooking, moveBooking } from "@/features/staff/admin-actions";
import * as schema from "@/features/staff/admin-schemas";
import type { BookingView } from "@/features/staff/service";
import { field } from "@/features/staff/ui";

type Props = {
  booking: BookingView;
  /** Days a booking can move to. */
  dates: string[];
  /** Set false on the schedule drawer where only rescheduling is offered. */
  allowCancel?: boolean;
  onDone: (
    message: string,
    movedTo?: { unitId: string; date: string; start: number },
  ) => void;
};

function CancelForm({ booking, onDone }: Omit<Props, "dates">) {
  const form = useForm({
    resolver: zodResolver(schema.cancel),
    defaultValues: {
      reference: booking.reference,
      reason: "",
      refund: booking.total,
    },
  });
  const { errors, isSubmitting } = form.formState;
  const problem =
    errors.reason?.message ?? errors.refund?.message ?? errors.root?.message;

  return (
    <form
      noValidate
      className="space-y-3"
      onSubmit={form.handleSubmit(async (values) => {
        const result = await cancelBooking(values);
        if ("error" in result) {
          form.setError("root", { message: result.error });
        } else onDone(`Cancelled ${booking.reference}.`);
      })}
    >
      <label className="block text-sm font-semibold">
        Reason
        <input {...form.register("reason")} className={field} />
      </label>
      <label className="block text-sm font-semibold">
        Refund to record, BDT
        <input
          {...form.register("refund", { valueAsNumber: true })}
          type="number"
          min={0}
          max={booking.total}
          className={field}
        />
      </label>
      <p className="text-sm text-muted-foreground">
        This cannot be undone. It records the refund only; give the money back
        yourself.
      </p>
      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
      <Button
        type="submit"
        variant="destructive"
        disabled={isSubmitting}
        className="w-full"
      >
        Confirm cancellation
      </Button>
    </form>
  );
}

function MoveForm({ booking, dates, onDone }: Props) {
  const courts = units.filter((unit) => unit.sport === booking.sportId);
  const form = useForm({
    resolver: zodResolver(schema.move),
    defaultValues: {
      reference: booking.reference,
      unitId: courts.find((unit) => unit.name === booking.unit)!.id,
      date: dates.includes(booking.date) ? booking.date : dates[0],
      start: booking.start,
    },
  });
  const { errors, isSubmitting } = form.formState;

  return (
    <form
      noValidate
      className="space-y-3"
      onSubmit={form.handleSubmit(async (values) => {
        const result = await moveBooking(values);
        if ("error" in result) {
          form.setError("root", { message: result.error });
        } else {
          onDone(`Moved ${booking.reference}.`, {
            unitId: values.unitId,
            date: values.date,
            start: values.start,
          });
        }
      })}
    >
      <label className="block text-sm font-semibold">
        New court
        <select {...form.register("unitId")} className={field}>
          {courts.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-semibold">
        New day
        <select {...form.register("date")} className={field}>
          {dates.map((day) => (
            <option key={day} value={day}>
              {formatDay(day)}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-semibold">
        New time
        <select
          {...form.register("start", { valueAsNumber: true })}
          className={field}
        >
          {slotStarts(booking.sportId).map((start) => (
            <option key={start} value={start}>
              {formatTime(start)}
            </option>
          ))}
        </select>
      </label>
      <p className="text-sm text-muted-foreground">
        What was paid stays the same.
      </p>
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting} className="w-full">
        Move booking
      </Button>
    </form>
  );
}

/** Move (re-schedule) or cancel, for admins. */
export function BookingAdmin({ allowCancel = true, ...props }: Props) {
  const [open, setOpen] = useState<"move" | "cancel">();
  if (props.booking.cancelled) return null;
  const actions = allowCancel
    ? (["move", "cancel"] as const)
    : (["move"] as const);
  return (
    <div className="mt-4 space-y-3 border-t pt-3">
      <div className="flex gap-2">
        {actions.map((item) => (
          <Button
            key={item}
            variant="outline"
            size="sm"
            aria-expanded={open === item}
            onClick={() => setOpen(open === item ? undefined : item)}
          >
            {item === "move"
              ? allowCancel
                ? "Move"
                : "Re-schedule"
              : "Cancel booking"}
          </Button>
        ))}
      </div>
      {open === "move" && <MoveForm {...props} />}
      {allowCancel && open === "cancel" && <CancelForm {...props} />}
    </div>
  );
}
