import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";

import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { bookingStore } from "@/data/booking-store";
import { bookableSports, units } from "@/data/units";
import {
  CLOSES,
  DAYS_AHEAD,
  formatTime,
  OPENS,
} from "@/features/booking/rules";
import {
  ArenaShowcase,
  type ArenaDiscipline,
} from "@/features/staff/arena-showcase";
import { StaffSignInForm } from "@/features/staff/sign-in-form";

export const metadata: Metadata = { title: "Admin sign-in" };

const disciplines: ArenaDiscipline[] = bookableSports.map((sport) => ({
  id: sport.id,
  name: sport.name,
}));

async function Form() {
  // Accounts can change while the server runs.
  await io();
  const accounts = bookingStore.staff
    .filter((account) => account.active)
    .map(({ id, name, role }) => ({ id, name, role }));
  return <StaffSignInForm accounts={accounts} />;
}

function FormSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading sign in form"
      className="mt-6 space-y-4"
    >
      <div>
        <div className="h-4 w-24 animate-pulse rounded-sm bg-admin-surface-2" />
        <div className="mt-2 h-11 w-full animate-pulse rounded-lg bg-admin-surface-2" />
      </div>
      <div>
        <div className="h-4 w-28 animate-pulse rounded-sm bg-admin-surface-2" />
        <div className="mt-2 h-11 w-full animate-pulse rounded-lg bg-admin-surface-2" />
      </div>
      <div className="h-11 w-full animate-pulse rounded-lg bg-admin-surface-2" />
    </div>
  );
}

export default function Page() {
  const hoursLabel = `${formatTime(OPENS)} to ${formatTime(CLOSES)}`;

  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.15fr_0.85fr]">
      <ArenaShowcase
        disciplines={disciplines}
        totalUnits={units.length}
        bookingWindowDays={DAYS_AHEAD}
        hoursLabel={hoursLabel}
      />

      <section
        aria-label="Admin sign in"
        className="flex flex-col justify-between bg-admin-bg p-4 sm:p-8 lg:p-12"
      >
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 lg:hidden">
            <Logo variant="compact" className="h-9 w-auto" />
            <span className="font-heading text-sm font-semibold tracking-tight text-admin-ink">
              ABG Sports City
            </span>
          </div>

          <Link
            href="/"
            className="hidden items-center gap-2 text-xs font-semibold text-admin-muted transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-admin-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none lg:inline-flex"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to venue</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-admin-muted hover:text-admin-ink lg:hidden"
            >
              <ArrowLeft size={12} aria-hidden="true" />
              <span>Venue</span>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <div className="mx-auto my-auto w-full max-w-sm py-6 sm:max-w-md">
          <p className="text-xs font-semibold tracking-widest text-admin-brand uppercase">
            Staff desk · Demo
          </p>
          <h1 className="mt-2 font-heading text-2xl font-semibold tracking-tight text-balance text-admin-ink sm:text-3xl">
            Admin sign in
          </h1>
          <p className="mt-2 text-sm text-pretty text-admin-muted">
            Choose your desk profile and enter the shared passcode to manage
            today&apos;s courts.
          </p>

          <Suspense fallback={<FormSkeleton />}>
            <Form />
          </Suspense>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 text-xs text-admin-muted">
          <span>Asia/Dhaka time · BDT currency</span>
          <Link
            href="/book"
            className="inline-flex items-center gap-1 font-semibold text-admin-ink hover:underline"
          >
            <span>Public booking</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </footer>
      </section>
    </main>
  );
}
