import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";

import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { bookingStore } from "@/data/booking-store";
import { bookableSports, units } from "@/data/units";
import { StaffSignInForm } from "@/features/staff/sign-in-form";

export const metadata: Metadata = { title: "Admin sign-in" };

async function Form() {
  // Accounts can change while the server runs.
  await io();
  const accounts = bookingStore.staff
    .filter((account) => account.active)
    .map(({ id, name }) => ({ id, name }));
  return <StaffSignInForm accounts={accounts} />;
}

export default function Page() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section
        className="hero-wave relative hidden overflow-hidden p-12 text-[var(--admin-hero-ink)] lg:flex lg:flex-col lg:justify-between"
        style={{ background: "var(--admin-hero)" }}
      >
        <div className="relative z-10 flex items-center gap-3">
          <Logo variant="compact" onDark className="h-10 w-auto" />
          <div className="text-lg font-medium">ABG Sports City</div>
        </div>
        <div className="relative z-10 max-w-xl">
          <h2 className="text-5xl leading-[1.04] font-medium tracking-[-0.04em]">
            Run the venue from one place.
          </h2>
          <p className="mt-6 text-lg opacity-90">
            Daily court schedules, walk-in cash bookings, closures, dynamic
            holiday pricing and revenue reports for ABG Sports City, Dhaka.
          </p>
          <div className="mt-10 grid max-w-md grid-cols-3 gap-3 text-center">
            {[
              [String(bookableSports.length), "bookable sports"],
              [String(units.length), "courts & fields"],
              ["14d", "booking window"],
            ].map(([num, label]) => (
              <div
                key={label}
                className="rounded-2xl bg-stage-foreground/15 py-4 backdrop-blur"
              >
                <div className="tnum text-3xl font-light">{num}</div>
                <div className="text-xs opacity-90">{label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 text-sm opacity-80">
          Admin portal · demo data only
        </div>
      </section>

      <section className="flex flex-col justify-between p-6 sm:p-12">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="flex items-center gap-2.5 lg:hidden">
            <Logo variant="compact" className="h-9 w-auto" />
            <span className="text-sm font-semibold">ABG Sports City</span>
          </div>
          <ThemeToggle />
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-8">
          <div className="rounded-admin-card border border-admin-line/80 bg-admin-surface p-7 shadow-admin-card">
            <p className="mb-1 text-xs font-semibold tracking-widest text-admin-muted uppercase">
              Admin, demo
            </p>
            <h1 className="mb-1 text-3xl font-medium tracking-[-0.03em]">
              Admin sign-in
            </h1>
            <p className="mb-6 text-sm text-admin-muted">
              Choose an account and enter the shared admin passcode.
            </p>
            <Suspense fallback={<p role="status">Loading…</p>}>
              <Form />
            </Suspense>
          </div>
        </div>

        <p className="text-center text-xs text-admin-muted lg:text-left">
          Asia/Dhaka time · BDT currency
        </p>
      </section>
    </main>
  );
}
