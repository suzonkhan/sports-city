"use client";

import {
  Award,
  CalendarClock,
  CheckCircle2,
  Clock,
  Crown,
  Filter,
  MapPin,
  Phone,
  QrCode as QrIcon,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  UserCog,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { QrCode } from "@/components/shared/qr-code";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import type { MemberProfile } from "@/data/booking-store";
import { bookableSports } from "@/data/units";
import { signOut } from "@/features/booking/actions";
import { GatePassDialog } from "@/features/booking/gate-pass-dialog";
import type {
  MemberBookingView,
  MemberStats,
} from "@/features/booking/member-types";
import { ProfileForm } from "@/features/booking/profile-form";
import { formatBdt } from "@/lib/format";
import { cn } from "@/lib/utils";

const blockNotice: Record<"moved" | "late" | "cancelled", string> = {
  moved: "Already moved once.",
  late: "Cannot be moved in the 24 hours before the start.",
  cancelled: "Cancelled by the venue.",
};

type PortalTab = "bookings" | "profile";
type StatusFilter = "all" | "upcoming" | "previous" | "cancelled";

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function BookingTicketCard({
  booking,
  onOpenPass,
}: {
  booking: MemberBookingView;
  onOpenPass: (booking: MemberBookingView) => void;
}) {
  const statusPill = booking.cancelled
    ? {
        label: "Cancelled",
        className: "bg-status-cancelled-bg text-status-cancelled",
        stubLabel: "VOID PASS",
      }
    : booking.isPast
      ? {
          label: "Completed",
          className: "bg-muted text-muted-foreground",
          stubLabel: "ARCHIVED",
        }
      : {
          label: "Gate ready",
          className: "bg-status-paid-bg text-status-paid",
          stubLabel: "VALID ENTRY",
        };

  return (
    <li className="overflow-hidden rounded-2xl border bg-card transition-colors hover:border-ring/50">
      <div className="flex flex-col md:flex-row">
        {/* Main booking details */}
        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-bold",
                    booking.sportBadge,
                  )}
                >
                  {booking.sportName}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    statusPill.className,
                  )}
                >
                  {statusPill.label}
                </span>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  {booking.takenByName
                    ? `Walk-in · ${booking.takenByName}`
                    : "Online"}
                </span>
                {booking.rescheduled && (
                  <span className="rounded-full bg-status-reserved-bg px-2.5 py-0.5 text-xs font-semibold text-status-reserved">
                    Moved once
                  </span>
                )}
              </div>

              <div className="text-right">
                <p className="font-heading text-lg font-extrabold tabular-nums">
                  {formatBdt(booking.total)}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  {booking.reference}
                </p>
              </div>
            </div>

            <h3 className="mt-3 font-heading text-xl font-bold">
              {booking.sportName}, {booking.unitName}
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <CalendarClock aria-hidden="true" className="size-4" />
                {booking.dateLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock aria-hidden="true" className="size-4" />
                {booking.slotLabel} ({booking.durationMinutes} min)
              </span>
            </p>

            {(booking.rackets > 0 ||
              booking.addOnNames.length > 0 ||
              booking.promo) && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {booking.rackets > 0 && (
                  <span className="rounded-md border bg-background px-2 py-0.5 text-xs font-medium">
                    {booking.rackets}{" "}
                    {booking.rackets === 1 ? "racket" : "rackets"}
                  </span>
                )}
                {booking.addOnNames.map((name) => (
                  <span
                    key={name}
                    className="rounded-md border bg-background px-2 py-0.5 text-xs font-medium"
                  >
                    {name}
                  </span>
                ))}
                {booking.promo && (
                  <span className="rounded-md border bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                    Promo {booking.promo}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t pt-4">
            <Button asChild variant="outline" size="sm">
              <Link
                href={`/book/confirmed/${booking.reference}`}
                aria-label={`View receipt ${booking.reference}`}
              >
                View receipt
              </Link>
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onOpenPass(booking)}
            >
              <QrIcon aria-hidden="true" className="size-3.5" />
              Gate Pass
            </Button>

            {!booking.isPast &&
              !booking.cancelled &&
              (booking.rescheduleBlock ? (
                <p className="text-xs font-medium text-muted-foreground sm:ml-auto">
                  {blockNotice[booking.rescheduleBlock]}
                </p>
              ) : (
                <Button asChild size="sm">
                  <Link
                    href={`/book/reschedule/${booking.reference}`}
                    aria-label={`Reschedule ${booking.reference}`}
                  >
                    <RefreshCw aria-hidden="true" className="size-3.5" />
                    Reschedule
                  </Link>
                </Button>
              ))}

            {booking.isPast && !booking.cancelled && (
              <Button asChild variant="ghost" size="sm" className="sm:ml-auto">
                <Link href={`/book?sport=${booking.sportId}`}>
                  Book {booking.sportName.toLowerCase()} again
                </Link>
              </Button>
            )}

            {booking.cancelled && (
              <p className="text-xs font-semibold text-destructive sm:ml-auto">
                {blockNotice.cancelled}
                {booking.cancelled.refund > 0 &&
                  ` Refund recorded: ${formatBdt(booking.cancelled.refund)}.`}
              </p>
            )}
          </div>
        </div>

        {/* Perforated QR Gate Pass stub */}
        <div className="flex flex-row items-center justify-between gap-4 border-t border-dashed bg-muted/35 p-4 md:w-48 md:shrink-0 md:flex-col md:justify-center md:border-t-0 md:border-l md:p-5">
          <button
            type="button"
            onClick={() => onOpenPass(booking)}
            aria-label={`Open QR Gate Pass for ${booking.reference}`}
            className="group rounded-xl transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <QrCode
              value={booking.qrPayload}
              label={`Gate pass QR code for ${booking.reference}`}
              size={84}
              className={cn(booking.cancelled && "opacity-55")}
            />
          </button>
          <div className="text-right md:text-center">
            <p className="text-[0.6875rem] font-bold tracking-[0.16em] text-muted-foreground uppercase">
              {statusPill.stubLabel}
            </p>
            <p className="mt-0.5 font-mono text-xs font-bold">
              #{booking.verificationToken}
            </p>
            <button
              type="button"
              onClick={() => onOpenPass(booking)}
              className="mt-1 text-xs font-semibold underline underline-offset-4 hover:text-muted-foreground"
            >
              Expand pass
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

export function MemberPortal({
  initialProfile,
  bookings,
  stats,
}: {
  initialProfile: MemberProfile;
  bookings: MemberBookingView[];
  stats: MemberStats;
}) {
  const [profile, setProfile] = useState<MemberProfile>(initialProfile);
  const [tab, setTab] = useState<PortalTab>("bookings");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sportFilter, setSportFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [activePass, setActivePass] = useState<MemberBookingView | null>(null);

  const preferredSportName = useMemo(
    () =>
      bookableSports.find((s) => s.id === profile.preferredSport)?.name ??
      "Multi-sport",
    [profile.preferredSport],
  );

  const bookedSports = useMemo(() => {
    const map = new Map<string, string>();
    for (const b of bookings) map.set(b.sportId, b.sportName);
    return [...map.entries()].map(([id, name]) => ({ id, name }));
  }, [bookings]);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter === "upcoming" && (b.isPast || b.cancelled)) {
        return false;
      }
      if (statusFilter === "previous" && (!b.isPast || b.cancelled)) {
        return false;
      }
      if (statusFilter === "cancelled" && !b.cancelled) return false;
      if (sportFilter !== "all" && b.sportId !== sportFilter) return false;
      if (!text) return true;
      return (
        b.reference.toLowerCase().includes(text) ||
        b.sportName.toLowerCase().includes(text) ||
        b.unitName.toLowerCase().includes(text) ||
        b.dateLabel.toLowerCase().includes(text)
      );
    });
  }, [bookings, statusFilter, sportFilter, query]);

  const upcomingItems = filtered.filter((b) => !b.isPast);
  const previousItems = filtered.filter((b) => b.isPast);
  const nextActiveBooking = useMemo(
    () => bookings.find((b) => !b.isPast && !b.cancelled),
    [bookings],
  );

  const counts = {
    all: bookings.length,
    upcoming: bookings.filter((b) => !b.isPast && !b.cancelled).length,
    previous: bookings.filter((b) => b.isPast && !b.cancelled).length,
    cancelled: bookings.filter((b) => Boolean(b.cancelled)).length,
  };

  return (
    <div className="space-y-8">
      {/* Elite Member Identity Card */}
      <section
        aria-label="Member summary"
        className="on-stage overflow-hidden rounded-2xl border bg-stage-deep text-stage-foreground"
      >
        <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4 sm:items-center">
            <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-stage font-heading text-xl font-extrabold text-stage-foreground">
              {initialsFor(profile.name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-stage px-2.5 py-0.5 text-xs font-extrabold tracking-wider text-stage-foreground uppercase">
                  <Crown aria-hidden="true" className="size-3" />
                  {profile.memberTier} Member
                </span>
                <span className="rounded-full bg-stage px-2.5 py-0.5 font-mono text-xs text-stage-muted-foreground">
                  {profile.memberId}
                </span>
                <span className="text-xs text-stage-muted-foreground">
                  Member since {profile.memberSince}
                </span>
              </div>
              <h2 className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
                {profile.name}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-stage-muted-foreground">
                <span className="font-mono">{profile.phone}</span>
                {profile.email && <span>{profile.email}</span>}
                <span>
                  {preferredSportName}
                  {profile.skillLevel ? ` · ${profile.skillLevel}` : ""}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              asChild
              size="default"
              className="rounded-full bg-electric text-electric-foreground hover:bg-electric-hover"
            >
              <Link href="/book">Book a court</Link>
            </Button>
            <Button
              type="button"
              size="default"
              onClick={() =>
                setTab((current) =>
                  current === "profile" ? "bookings" : "profile",
                )
              }
              className="rounded-full border border-stage-foreground/25 bg-stage text-stage-foreground hover:bg-brand-surface"
            >
              <UserCog aria-hidden="true" className="size-4" />
              {tab === "profile" ? "View bookings" : "Manage profile"}
            </Button>
            <form action={signOut}>
              <Button
                type="submit"
                size="default"
                className="rounded-full border border-stage-foreground/25 bg-stage text-stage-foreground hover:bg-brand-surface"
              >
                Sign out
              </Button>
            </form>
          </div>
        </div>

        {/* KPI Bar */}
        <div className="grid grid-cols-2 border-t border-stage-foreground/15 bg-stage/60 sm:grid-cols-4">
          <div className="border-r border-b border-stage-foreground/15 p-4 sm:border-b-0 sm:px-6">
            <p className="text-xs font-semibold tracking-wider text-stage-muted-foreground uppercase">
              Upcoming
            </p>
            <p className="mt-1 font-heading text-2xl font-extrabold tabular-nums">
              {stats.upcomingCount}
            </p>
            <p className="mt-0.5 text-xs text-stage-muted-foreground">
              {stats.nextSessionSummary ?? "No upcoming slots"}
            </p>
          </div>
          <div className="border-b border-stage-foreground/15 p-4 sm:border-r sm:border-b-0 sm:px-6">
            <p className="text-xs font-semibold tracking-wider text-stage-muted-foreground uppercase">
              Previous sessions
            </p>
            <p className="mt-1 font-heading text-2xl font-extrabold tabular-nums">
              {stats.completedCount}
            </p>
            <p className="mt-0.5 text-xs text-stage-muted-foreground">
              {stats.cancelledCount > 0
                ? `${stats.cancelledCount} cancelled`
                : "All completed"}
            </p>
          </div>
          <div className="border-r border-stage-foreground/15 p-4 sm:px-6">
            <p className="text-xs font-semibold tracking-wider text-stage-muted-foreground uppercase">
              Court hours
            </p>
            <p className="mt-1 font-heading text-2xl font-extrabold tabular-nums">
              {stats.totalHoursLabel}
            </p>
            <p className="mt-0.5 text-xs text-stage-muted-foreground">
              {stats.favoriteSport
                ? `Top sport: ${stats.favoriteSport}`
                : "Ready to play"}
            </p>
          </div>
          <div className="p-4 sm:px-6">
            <p className="text-xs font-semibold tracking-wider text-stage-muted-foreground uppercase">
              Net spend
            </p>
            <p className="mt-1 font-heading text-2xl font-extrabold tabular-nums">
              {formatBdt(stats.netSpend)}
            </p>
            <p className="mt-0.5 text-xs text-stage-muted-foreground">
              Includes gear &amp; promos
            </p>
          </div>
        </div>
      </section>

      {/* Portal Tabs */}
      <div
        role="tablist"
        aria-label="Member portal sections"
        className="inline-flex rounded-xl border bg-muted p-1"
      >
        <button
          id="portal-tab-bookings"
          type="button"
          role="tab"
          aria-selected={tab === "bookings"}
          aria-controls="portal-panel-bookings"
          onClick={() => setTab("bookings")}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
            tab === "bookings"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Ticket aria-hidden="true" className="size-4" />
          Bookings &amp; Gate Passes
        </button>
        <button
          id="portal-tab-profile"
          type="button"
          role="tab"
          aria-selected={tab === "profile"}
          aria-controls="portal-panel-profile"
          onClick={() => setTab("profile")}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
            tab === "profile"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <UserCog aria-hidden="true" className="size-4" />
          Profile &amp; Preferences
        </button>
      </div>

      {tab === "profile" ? (
        <div
          id="portal-panel-profile"
          role="tabpanel"
          aria-labelledby="portal-tab-profile"
        >
          <ProfileForm
            profile={profile}
            onSaved={(updated) => setProfile(updated)}
          />
        </div>
      ) : (
        <div
          id="portal-panel-bookings"
          role="tabpanel"
          aria-labelledby="portal-tab-bookings"
          className="space-y-8"
        >
          {/* Next session concierge briefing */}
          {nextActiveBooking && (
            <section
              aria-label="Next court session briefing"
              className="rounded-2xl border bg-card p-5 sm:p-6"
            >
              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <div className="space-y-2">
                  <p className="inline-flex items-center gap-1.5 rounded-full bg-status-paid-bg px-3 py-0.5 text-xs font-bold text-status-paid">
                    <Sparkles aria-hidden="true" className="size-3.5" />
                    Next court arrival briefing
                  </p>
                  <h2 className="font-heading text-xl font-bold sm:text-2xl">
                    {nextActiveBooking.sportName} · {nextActiveBooking.unitName}{" "}
                    — {nextActiveBooking.dateLabel},{" "}
                    {nextActiveBooking.slotLabel}
                  </h2>
                  <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck aria-hidden="true" className="size-4" />
                      Gate check-in 10 min before start
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin aria-hidden="true" className="size-4" />
                      {siteConfig.address}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone aria-hidden="true" className="size-4" />
                      Desk info: {siteConfig.phoneDisplay}
                    </span>
                  </div>
                  {(nextActiveBooking.rackets > 0 ||
                    nextActiveBooking.addOnNames.length > 0 ||
                    profile.preferences.courtSideNotes) && (
                    <p className="text-xs text-muted-foreground">
                      <strong className="text-foreground">Desk prep:</strong>{" "}
                      {[
                        nextActiveBooking.rackets > 0
                          ? `${nextActiveBooking.rackets} rental rackets`
                          : null,
                        ...nextActiveBooking.addOnNames,
                        profile.preferences.courtSideNotes,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-4">
                  <QrCode
                    value={nextActiveBooking.qrPayload}
                    label={`Quick Gate Pass QR for ${nextActiveBooking.reference}`}
                    size={72}
                  />
                  <Button
                    type="button"
                    size="lg"
                    onClick={() => setActivePass(nextActiveBooking)}
                  >
                    <QrIcon aria-hidden="true" className="size-4" />
                    Open Gate Pass
                  </Button>
                </div>
              </div>
            </section>
          )}

          {/* Filter & Search bar */}
          {bookings.length > 0 && (
            <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ["all", "All"],
                    ["upcoming", "Upcoming"],
                    ["previous", "Previous"],
                    ["cancelled", "Cancelled"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    aria-pressed={statusFilter === key}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                      statusFilter === key
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {label} ({counts[key]})
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {bookedSports.length > 1 && (
                  <label className="relative flex items-center">
                    <Filter
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 size-3.5 text-muted-foreground"
                    />
                    <select
                      aria-label="Filter by sport"
                      value={sportFilter}
                      onChange={(e) => setSportFilter(e.target.value)}
                      className="h-9 rounded-lg border border-input bg-background pr-3 pl-8 text-xs font-medium"
                    >
                      <option value="all">All sports</option>
                      {bookedSports.map((sport) => (
                        <option key={sport.id} value={sport.id}>
                          {sport.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label className="relative flex flex-1 items-center sm:w-56 sm:flex-none">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 size-3.5 text-muted-foreground"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Reference, court, sport…"
                    aria-label="Search bookings"
                    className="h-9 w-full rounded-lg border border-input bg-background pr-3 pl-8 text-xs"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Empty state */}
          {bookings.length === 0 && (
            <div className="rounded-2xl border bg-card p-8 text-center">
              <h2 className="font-heading text-xl font-bold">
                No bookings yet
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Reserve a court online and your digital Gate Pass QR code will
                appear here immediately.
              </p>
              <Button asChild size="lg" className="mt-5">
                <Link href="/book">Book a slot</Link>
              </Button>
            </div>
          )}

          {bookings.length > 0 && filtered.length === 0 && (
            <div className="rounded-2xl border bg-card p-8 text-center">
              <p className="font-semibold">No bookings match your filters.</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setStatusFilter("all");
                  setSportFilter("all");
                  setQuery("");
                }}
              >
                Reset filters
              </Button>
            </div>
          )}

          {/* Grouped Bookings */}
          {[
            {
              title: "Upcoming",
              subtitle:
                "Active Gate Passes ready for court entry verification.",
              items: upcomingItems,
            },
            {
              title: "Previous",
              subtitle:
                "Completed and archived bookings with digital receipts.",
              items: previousItems,
            },
          ]
            .filter((group) => group.items.length > 0)
            .map((group) => (
              <section key={group.title} aria-label={group.title}>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-heading text-xl font-bold">
                    {group.title}{" "}
                    <span className="text-sm font-medium text-muted-foreground">
                      ({group.items.length})
                    </span>
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {group.subtitle}
                  </p>
                </div>
                <ul className="space-y-4">
                  {group.items.map((booking) => (
                    <BookingTicketCard
                      key={booking.reference}
                      booking={booking}
                      onOpenPass={setActivePass}
                    />
                  ))}
                </ul>
              </section>
            ))}

          {/* Venue Policies & Member Privileges */}
          <section
            aria-label="Venue policies and member guidance"
            className="grid gap-4 md:grid-cols-3"
          >
            <div className="rounded-2xl border bg-card p-5">
              <p className="flex items-center gap-2 font-heading text-sm font-bold">
                <CheckCircle2 aria-hidden="true" className="size-4" />
                QR Gate Pass check-in
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Each booking carries a unique cryptographic Gate Pass. Show the
                QR code on your phone at reception 10 minutes before your slot.
              </p>
            </div>
            <div className="rounded-2xl border bg-card p-5">
              <p className="flex items-center gap-2 font-heading text-sm font-bold">
                <RefreshCw aria-hidden="true" className="size-4" />
                Rescheduling policy
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                A booking can be moved once, up to 24 hours before it starts,
                within the same sport. A dearer time costs the difference; a
                cheaper one is not refunded. Bookings cannot be cancelled for a
                refund.
              </p>
            </div>
            <div className="rounded-2xl border bg-card p-5">
              <p className="flex items-center gap-2 font-heading text-sm font-bold">
                <Award aria-hidden="true" className="size-4" />
                Venue hours &amp; concierge
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Open {siteConfig.hours} at {siteConfig.address}. For general
                venue information call{" "}
                <span className="font-semibold text-foreground">
                  {siteConfig.phoneDisplay}
                </span>
                .
              </p>
            </div>
          </section>
        </div>
      )}

      <GatePassDialog
        booking={activePass}
        open={Boolean(activePass)}
        onOpenChange={(open) => {
          if (!open) setActivePass(null);
        }}
      />
    </div>
  );
}
