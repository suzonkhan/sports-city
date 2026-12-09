"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { staffSignIn } from "@/features/staff/actions";
import { staffSignInSchema } from "@/features/staff/schemas";

const field =
  "mt-1 h-11 w-full rounded-lg border border-input bg-background px-3 aria-invalid:border-destructive";

export function StaffSignInForm({
  accounts,
}: {
  accounts: { id: string; name: string }[];
}) {
  const form = useForm({
    resolver: zodResolver(staffSignInSchema),
    defaultValues: { staffId: accounts[0].id, passcode: "" },
  });
  const { errors, isSubmitting } = form.formState;
  const problem = errors.passcode?.message ?? errors.root?.message;

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        const result = await staffSignIn(values);
        if (result) form.setError("root", { message: result.error });
      })}
    >
      <label className="block text-sm font-semibold">
        Who are you?
        <select {...form.register("staffId")} className={field}>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-semibold">
        Staff passcode
        <input
          {...form.register("passcode")}
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(problem)}
          aria-describedby={problem ? "passcode-problem" : undefined}
          className={field}
        />
      </label>
      {problem && (
        <p
          id="passcode-problem"
          role="alert"
          className="text-sm text-destructive"
        >
          {problem}
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full"
      >
        Sign in
      </Button>
    </form>
  );
}
