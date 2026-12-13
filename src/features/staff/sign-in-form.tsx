"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, ChevronDown, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import type { StaffRole } from "@/data/staff";
import { staffSignIn } from "@/features/staff/actions";
import { staffSignInSchema } from "@/features/staff/schemas";

export type SignInAccount = {
  id: string;
  name: string;
  role: StaffRole;
};

const roleScope: Record<StaffRole, string> = {
  admin: "Admin · Full venue, closures, prices, reports, accounts",
  "front-desk": "Front desk · Day schedule, walk in cash, ball boys",
};

export function StaffSignInForm({ accounts }: { accounts: SignInAccount[] }) {
  const [showPasscode, setShowPasscode] = useState(false);
  const [selectedId, setSelectedId] = useState(accounts[0]?.id ?? "");
  const form = useForm({
    resolver: zodResolver(staffSignInSchema),
    defaultValues: { staffId: accounts[0]?.id ?? "", passcode: "" },
  });
  const { errors, isSubmitting } = form.formState;
  const problem = errors.passcode?.message ?? errors.root?.message;

  const selectedAccount =
    accounts.find((account) => account.id === selectedId) ?? accounts[0];
  const staffRegister = form.register("staffId");

  return (
    <form
      noValidate
      className="mt-6 space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        const result = await staffSignIn(values);
        if (result) form.setError("root", { message: result.error });
      })}
    >
      <div>
        <label
          htmlFor="staff-account"
          className="block text-sm font-semibold text-admin-ink"
        >
          Who are you?
        </label>
        <div className="relative mt-2">
          <select
            id="staff-account"
            {...staffRegister}
            onChange={(event) => {
              staffRegister.onChange(event);
              setSelectedId(event.target.value);
            }}
            className="h-11 w-full appearance-none rounded-lg border border-input bg-admin-surface pr-10 pl-3 text-sm font-medium text-admin-ink transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-admin-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
          >
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-admin-muted"
          />
        </div>
        {selectedAccount && (
          <p className="mt-2 text-xs text-admin-muted">
            {roleScope[selectedAccount.role]}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="admin-passcode"
          className="block text-sm font-semibold text-admin-ink"
        >
          Admin passcode
        </label>
        <div className="relative mt-2">
          <input
            id="admin-passcode"
            {...form.register("passcode")}
            type={showPasscode ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter shared desk passcode"
            aria-invalid={Boolean(problem)}
            aria-describedby={problem ? "passcode-problem" : undefined}
            className="h-11 w-full rounded-lg border border-input bg-admin-surface pr-11 pl-3 text-sm text-admin-ink transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] placeholder:text-admin-muted/70 hover:border-admin-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive motion-reduce:transition-none"
          />
          <button
            type="button"
            aria-label={showPasscode ? "Hide passcode" : "Show passcode"}
            aria-pressed={showPasscode}
            onClick={() => setShowPasscode((prev) => !prev)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-admin-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-admin-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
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
          className="text-sm font-medium text-status-cancelled"
        >
          {problem}
        </p>
      )}

      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
        className="w-full rounded-lg transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] motion-reduce:transition-none"
      >
        <span>{isSubmitting ? "Signing in..." : "Sign in"}</span>
        <ArrowRight size={16} aria-hidden="true" />
      </Button>

      <p className="text-xs text-admin-muted">
        12 hour session · Locks for 5 min after 5 failed tries
      </p>
    </form>
  );
}
