"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Shield, Sparkles, UserCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import type { MemberProfile } from "@/data/booking-store";
import { bookableSports } from "@/data/units";
import { saveProfile } from "@/features/booking/actions";
import {
  profileSchema,
  type ProfileFormValues,
} from "@/features/booking/schemas";

const inputClass =
  "mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm aria-invalid:border-destructive";

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p
      id={id}
      role="alert"
      className="mt-1 text-xs font-medium text-destructive"
    >
      {message}
    </p>
  ) : null;
}

export function ProfileForm({
  profile,
  onSaved,
}: {
  profile: MemberProfile;
  onSaved?: (next: MemberProfile) => void;
}) {
  const [savedNotice, setSavedNotice] = useState<string>();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile.name,
      email: profile.email ?? "",
      preferredSport: profile.preferredSport ?? "",
      skillLevel: profile.skillLevel ?? "",
      handedness: profile.handedness ?? "",
      emergencyContactName: profile.emergencyContactName ?? "",
      emergencyContactPhone: profile.emergencyContactPhone ?? "",
      smsReminders: profile.preferences.smsReminders,
      emailReceipts: profile.preferences.emailReceipts,
      courtSideNotes: profile.preferences.courtSideNotes ?? "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSavedNotice(undefined);
    const result = await saveProfile(values);
    if (!result.ok) {
      form.setError("root", { message: result.error });
      return;
    }
    setSavedNotice("Member profile and court preferences saved.");
    onSaved?.(result.profile);
  });

  const { errors, isSubmitting } = form.formState;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Identity */}
        <section className="rounded-2xl border bg-card p-6">
          <div className="flex items-center gap-2.5 border-b pb-4">
            <span className="grid size-9 place-items-center rounded-lg bg-muted">
              <UserCheck aria-hidden="true" className="size-4" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-bold">
                Member identity
              </h2>
              <p className="text-xs text-muted-foreground">
                Used on your Gate Passes, receipts, and desk check-in.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-sm font-semibold"
              >
                Full name
              </label>
              <input
                id="profile-name"
                {...form.register("name")}
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "profile-name-err" : undefined}
                className={inputClass}
              />
              <FieldError
                id="profile-name-err"
                message={errors.name?.message}
              />
            </div>

            <div>
              <label
                htmlFor="profile-phone"
                className="block text-sm font-semibold"
              >
                Verified mobile number
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={profile.phone}
                readOnly
                disabled
                className={`${inputClass} cursor-not-allowed bg-muted font-mono text-muted-foreground`}
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Sign-in mobile number cannot be changed here; sign out and
                verify a new number to switch accounts.
              </p>
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-sm font-semibold"
              >
                Email address (optional)
              </label>
              <input
                id="profile-email"
                type="email"
                placeholder="name@example.com"
                {...form.register("email")}
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "profile-email-err" : undefined
                }
                className={inputClass}
              />
              <FieldError
                id="profile-email-err"
                message={errors.email?.message}
              />
            </div>
          </div>
        </section>

        {/* Athletic preferences */}
        <section className="rounded-2xl border bg-card p-6">
          <div className="flex items-center gap-2.5 border-b pb-4">
            <span className="grid size-9 place-items-center rounded-lg bg-muted">
              <Sparkles aria-hidden="true" className="size-4" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-bold">
                Athletic profile &amp; concierge
              </h2>
              <p className="text-xs text-muted-foreground">
                Tailors your court setup and reception notes.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="profile-sport"
                className="block text-sm font-semibold"
              >
                Primary sport
              </label>
              <select
                id="profile-sport"
                {...form.register("preferredSport")}
                className={inputClass}
              >
                <option value="">No preference</option>
                {bookableSports.map((sport) => (
                  <option key={sport.id} value={sport.id}>
                    {sport.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-level"
                className="block text-sm font-semibold"
              >
                Playing level
              </label>
              <select
                id="profile-level"
                {...form.register("skillLevel")}
                className={inputClass}
              >
                <option value="">Not specified</option>
                <option value="Recreational">Recreational</option>
                <option value="Club">Club</option>
                <option value="Competitive">Competitive</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-hand"
                className="block text-sm font-semibold"
              >
                Dominant hand
              </label>
              <select
                id="profile-hand"
                {...form.register("handedness")}
                className={inputClass}
              >
                <option value="">Not specified</option>
                <option value="Right-handed">Right-handed</option>
                <option value="Left-handed">Left-handed</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="profile-notes"
                className="block text-sm font-semibold"
              >
                Court-side &amp; concierge notes
              </label>
              <textarea
                id="profile-notes"
                rows={3}
                placeholder="Preferred court lighting, equipment sizing, or arrival preferences…"
                {...form.register("courtSideNotes")}
                aria-invalid={Boolean(errors.courtSideNotes)}
                aria-describedby={
                  errors.courtSideNotes ? "profile-notes-err" : undefined
                }
                className="mt-1.5 w-full rounded-lg border border-input bg-background p-3 text-sm aria-invalid:border-destructive"
              />
              <FieldError
                id="profile-notes-err"
                message={errors.courtSideNotes?.message}
              />
            </div>
          </div>
        </section>

        {/* Emergency & Alerts */}
        <section className="rounded-2xl border bg-card p-6 lg:col-span-2">
          <div className="flex items-center gap-2.5 border-b pb-4">
            <span className="grid size-9 place-items-center rounded-lg bg-muted">
              <Shield aria-hidden="true" className="size-4" />
            </span>
            <div>
              <h2 className="font-heading text-lg font-bold">
                Emergency contact &amp; alerts
              </h2>
              <p className="text-xs text-muted-foreground">
                On-file safety contact and booking notification channels.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="profile-em-name"
                  className="block text-sm font-semibold"
                >
                  Emergency contact name
                </label>
                <input
                  id="profile-em-name"
                  {...form.register("emergencyContactName")}
                  className={inputClass}
                />
                <FieldError
                  id="profile-em-name-err"
                  message={errors.emergencyContactName?.message}
                />
              </div>

              <div>
                <label
                  htmlFor="profile-em-phone"
                  className="block text-sm font-semibold"
                >
                  Emergency contact mobile
                </label>
                <input
                  id="profile-em-phone"
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  {...form.register("emergencyContactPhone")}
                  aria-invalid={Boolean(errors.emergencyContactPhone)}
                  aria-describedby={
                    errors.emergencyContactPhone
                      ? "profile-em-phone-err"
                      : undefined
                  }
                  className={inputClass}
                />
                <FieldError
                  id="profile-em-phone-err"
                  message={errors.emergencyContactPhone?.message}
                />
              </div>
            </div>

            <div className="space-y-3 rounded-xl border bg-background p-4">
              <p className="text-sm font-semibold">Notification preferences</p>
              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  {...form.register("smsReminders")}
                  className="mt-1 size-4 rounded border-input"
                />
                <span>
                  <span className="block font-medium">SMS slot reminders</span>
                  <span className="text-xs text-muted-foreground">
                    Gate Pass &amp; court number reminder 2 hours before start.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  {...form.register("emailReceipts")}
                  className="mt-1 size-4 rounded border-input"
                />
                <span>
                  <span className="block font-medium">
                    Email booking receipts
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Send PDF-ready invoice &amp; Gate Pass copy to your email.
                  </span>
                </span>
              </label>
            </div>
          </div>
        </section>
      </div>

      {errors.root?.message && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {errors.root.message}
        </p>
      )}

      {savedNotice && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl border bg-status-paid-bg px-4 py-3 text-sm font-semibold text-status-paid"
        >
          <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />
          {savedNotice}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-6 py-4">
        <p className="text-xs text-muted-foreground">
          Demo environment: profile changes persist in server memory until
          restart.
        </p>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save profile"}
        </Button>
      </div>
    </form>
  );
}
