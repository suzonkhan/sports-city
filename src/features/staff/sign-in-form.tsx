"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { staffSignIn } from "@/features/staff/actions";
import { staffSignInSchema } from "@/features/staff/schemas";

const field =
  "mt-1 h-11 w-full rounded-sm border border-admin-line bg-admin-surface px-3 text-admin-ink aria-invalid:border-destructive";

export function StaffSignInForm({
  accounts,
}: {
  accounts: { id: string; name: string }[];
}) {
  const [showPasscode, setShowPasscode] = useState(false);
  const form = useForm({
    resolver: zodResolver(staffSignInSchema),
    defaultValues: { staffId: accounts[0]?.id ?? "", passcode: "" },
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
      <div>
        <label htmlFor="admin-passcode" className="block text-sm font-semibold">
          Admin passcode
        </label>
        <div className="relative mt-1">
          <input
            id="admin-passcode"
            {...form.register("passcode")}
            type={showPasscode ? "text" : "password"}
            autoComplete="current-password"
            aria-invalid={Boolean(problem)}
            aria-describedby={problem ? "passcode-problem" : undefined}
            className="h-11 w-full rounded-sm border border-admin-line bg-admin-surface pr-11 pl-3 text-admin-ink aria-invalid:border-destructive"
          />
          <button
            type="button"
            aria-label={showPasscode ? "Hide passcode" : "Show passcode"}
            aria-pressed={showPasscode}
            onClick={() => setShowPasscode((prev) => !prev)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-admin-muted hover:text-admin-ink"
          >
            {showPasscode ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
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
