"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { addHoliday, addStaff } from "@/features/staff/admin-actions";
import * as schema from "@/features/staff/admin-schemas";
import { field } from "@/features/staff/ui";

export function HolidayForm({ today }: { today: string }) {
  const form = useForm({
    resolver: zodResolver(schema.holiday),
    defaultValues: { date: "" },
  });
  const { errors, isSubmitting } = form.formState;
  const problem = errors.date?.message ?? errors.root?.message;

  return (
    <form
      noValidate
      className="space-y-3"
      onSubmit={form.handleSubmit(async (values) => {
        const result = await addHoliday(values);
        if ("error" in result) {
          form.setError("root", { message: result.error });
        } else form.reset();
      })}
    >
      <div className="flex items-end gap-2">
        <label className="block min-w-0 flex-1 text-sm font-semibold">
          Holiday date
          <input
            {...form.register("date")}
            type="date"
            min={today}
            className="mt-1 h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-3 text-sm text-admin-ink"
          />
        </label>
        <Button type="submit" size="sm" disabled={isSubmitting} className="h-9">
          Add holiday
        </Button>
      </div>
      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
    </form>
  );
}

export function StaffForm() {
  const form = useForm({
    resolver: zodResolver(schema.newStaff),
    defaultValues: { name: "", role: "front-desk" as const },
  });
  const { errors, isSubmitting } = form.formState;
  const problem = errors.name?.message ?? errors.root?.message;

  return (
    <form
      noValidate
      className="flex flex-wrap items-end gap-3"
      onSubmit={form.handleSubmit(async (values) => {
        const result = await addStaff(values);
        if ("error" in result) {
          form.setError("root", { message: result.error });
        } else form.reset();
      })}
    >
      <label className="block text-sm font-semibold">
        New account name
        <input
          {...form.register("name")}
          autoComplete="off"
          className={field}
        />
      </label>
      <label className="block text-sm font-semibold">
        Role
        <select {...form.register("role")} className={field}>
          <option value="front-desk">Front desk</option>
          <option value="admin">Admin</option>
        </select>
      </label>
      <Button type="submit" disabled={isSubmitting}>
        Add account
      </Button>
      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem}
        </p>
      )}
    </form>
  );
}
