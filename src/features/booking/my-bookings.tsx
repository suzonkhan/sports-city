import {
  CalendarCheck2,
  QrCode as QrIcon,
  ShieldCheck,
  Sparkles,
  UserCog,
} from "lucide-react";
import { io } from "next/cache";

import { sports } from "@/config/sports";
import { bookingStore, type Booking } from "@/data/booking-store";
import { bookableSports } from "@/data/units";
import {
  DEMO_MEMBER_PHONE,
  ensureDemoMember,
  gatePassVerification,
} from "@/features/booking/member-demo";
import { MemberPortal } from "@/features/booking/member-portal";
import type {
  MemberBookingView,
  MemberStats,
} from "@/features/booking/member-types";
import { getOrCreateProfile } from "@/features/booking/profile";
import {
  chosenAddOns,
  formatDay,
  formatSlot,
  formatTime,
  rescheduleBlock,
  startsAt,
  unitSlotMinutes,
} from "@/features/booking/rules";
import { bookingsFor, findUnit } from "@/features/booking/service";
import { SignInForm } from "@/features/booking/sign-in-form";
import { readVisitorId } from "@/features/booking/visitor";

function toView(booking: Booking, now: Date): MemberBookingView {
  const unit = findUnit(booking.unitId)!;
  const sport = bookableSports.find((item) => item.id === unit.sport)!;
  const sportMeta = sports.find((item) => item.id === unit.sport)!;
  const isPast = startsAt(booking.date, booking.start) <= now.getTime();
  const { token, qrPayload } = gatePassVerification(booking);
  const takenByName = booking.takenBy
    ? bookingStore.staff.find((s) => s.id === booking.takenBy)?.name
    : undefined;
  const cancelledByName = booking.cancelled?.by
    ? bookingStore.staff.find((s) => s.id === booking.cancelled?.by)?.name
    : undefined;

  return {
    reference: booking.reference,
    sportId: unit.sport,
    sportName: sport.name,
    sportBadge: sportMeta.badge,
    unitId: unit.id,
    unitName: unit.name,
    date: booking.date,
    dateLabel: formatDay(booking.date),
    start: booking.start,
    slotLabel: formatSlot(unit.sport, booking.start, unitSlotMinutes(unit)),
    durationMinutes: unitSlotMinutes(unit),
    total: booking.total,
    rackets: booking.rackets,
    addOnNames: chosenAddOns(unit.sport, booking.addOns, unit.area).map(
      (a) => a.name,
    ),
    promo: booking.promo,
    rescheduled: Boolean(booking.rescheduled),
    takenByName,
    isPast,
    rescheduleBlock: rescheduleBlock(booking, now),
    cancelled: booking.cancelled && {
      reason: booking.cancelled.reason,
      refund: booking.cancelled.refund,
      byName: cancelledByName,
    },
    verificationToken: token,
    qrPayload,
    customerName: booking.customer.name,
    customerPhone: booking.customer.phone,
  };
}

function buildStats(views: MemberBookingView[]): MemberStats {
  const activeUpcoming = views.filter((b) => !b.isPast && !b.cancelled);
  const completed = views.filter((b) => b.isPast && !b.cancelled);
  const cancelled = views.filter((b) => Boolean(b.cancelled));
  const playable = views.filter((b) => !b.cancelled);

  const totalMinutes = playable.reduce(
    (sum, item) => sum + item.durationMinutes,
    0,
  );
  const hours = totalMinutes / 60;
  const totalHoursLabel = `${Number.isInteger(hours) ? hours : hours.toFixed(1)} hrs`;

  const netSpend = views.reduce(
    (sum, item) => sum + item.total - (item.cancelled?.refund ?? 0),
    0,
  );

  const sportCounts = new Map<string, number>();
  for (const item of playable) {
    sportCounts.set(item.sportName, (sportCounts.get(item.sportName) ?? 0) + 1);
  }
  const favoriteSport = [...sportCounts.entries()].sort(
    (a, b) => b[1] - a[1],
  )[0]?.[0];

  const next = activeUpcoming[0];
  const nextSessionSummary = next
    ? `${next.dateLabel} · ${formatTime(next.start)}`
    : undefined;

  return {
    upcomingCount: activeUpcoming.length,
    completedCount: completed.length,
    cancelledCount: cancelled.length,
    totalHoursLabel,
    netSpend,
    favoriteSport,
    nextSessionSummary,
  };
}

const highlights = [
  {
    icon: QrIcon,
    title: "QR Gate Pass tickets",
    detail:
      "Every booking generates a scannable Gate Pass QR code for instant reception verification.",
  },
  {
    icon: UserCog,
    title: "Profile & court preferences",
    detail:
      "Manage your member profile, primary sport, skill level, emergency contact, and desk notes.",
  },
  {
    icon: CalendarCheck2,
    title: "Full match & receipt archive",
    detail:
      "Review upcoming sessions, completed courts, add-ons, walk-ins, and reschedule online.",
  },
];

/** Everything booked with the signed-in mobile number, plus profile management. */
export async function MyBookings() {
  const visitorId = await readVisitorId();
  // The time must be read on each request, never while prerendering.
  await io();
  const now = new Date();
  ensureDemoMember(bookingStore, now);
  const customer = bookingStore.customers.get(visitorId);

  if (!customer) {
    return (
      <div className="mx-auto grid max-w-5xl items-start gap-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <div className="rounded-2xl border bg-card p-6 sm:p-7">
          <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            Member access
          </p>
          <h2 className="mt-1 font-heading text-2xl font-bold">
            Your mobile number
          </h2>
          <p className="mt-1.5 mb-5 text-sm text-muted-foreground">
            Verify your mobile number to access your Gate Passes, profile, and
            booking history.
          </p>
          <SignInForm showDemoFill />
        </div>

        <aside className="on-stage rounded-2xl border bg-stage-deep p-6 text-stage-foreground sm:p-8">
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-stage-muted-foreground uppercase">
            <Sparkles aria-hidden="true" className="size-3.5" />
            ABG Member Portal
          </p>
          <h3 className="mt-2 font-heading text-2xl font-extrabold">
            Built for seamless matchday arrival
          </h3>
          <p className="mt-2 text-sm text-stage-muted-foreground">
            Sign in with demo mobile{" "}
            <span className="font-mono font-bold text-stage-foreground">
              {DEMO_MEMBER_PHONE}
            </span>{" "}
            to preview an Elite member profile with upcoming passes and past
            bookings across 6 sports.
          </p>

          <ul className="mt-6 space-y-4">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-xl border border-stage-foreground/15 bg-stage/60 p-4"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-stage-foreground text-stage">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                  <div>
                    <p className="font-heading text-sm font-bold">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-stage-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="mt-6 flex items-center gap-2 text-xs text-stage-muted-foreground">
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
            Demo sign-in: the 6-digit verification code is displayed directly on
            screen.
          </p>
        </aside>
      </div>
    );
  }

  const profile = getOrCreateProfile(bookingStore, customer, now);
  const all = bookingsFor(bookingStore, customer.phone);
  const ahead = (booking: Booking) =>
    startsAt(booking.date, booking.start) > now.getTime();
  const ordered = [
    ...all.filter(ahead),
    ...all.filter((b) => !ahead(b)).reverse(),
  ];
  const views = ordered.map((booking) => toView(booking, now));
  const stats = buildStats(views);

  return (
    <MemberPortal initialProfile={profile} bookings={views} stats={stats} />
  );
}
