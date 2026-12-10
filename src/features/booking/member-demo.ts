import { createHash, randomUUID } from "node:crypto";

import type {
  Booking,
  BookingStore,
  Cancellation,
  MemberProfile,
} from "@/data/booking-store";
import { addDays, venueClock } from "@/features/booking/rules";
import {
  activeBookings,
  clash,
  findUnit,
  priceSnapshot,
  quote,
} from "@/features/booking/service";

export const DEMO_MEMBER_PHONE = "01814758170";
export const DEMO_MEMBER_NAME = "ABG Elite Member";

const globalMemberSeed = globalThis as typeof globalThis & {
  abgDemoMemberSeeded?: WeakSet<BookingStore>;
};

export function createDemoEliteProfile(
  phone = DEMO_MEMBER_PHONE,
): MemberProfile {
  return {
    phone,
    name: DEMO_MEMBER_NAME,
    email: "member.demo@abgsportscity.example",
    preferredSport: "padel",
    skillLevel: "Club",
    handedness: "Right-handed",
    emergencyContactName: "Demo Emergency Contact",
    emergencyContactPhone: "01800000099",
    memberTier: "Elite",
    memberSince: "2025-04",
    memberId: `ABG-ELT-${phone.slice(-4)}`,
    preferences: {
      smsReminders: true,
      emailReceipts: true,
      courtSideNotes:
        "Prefer indoor court lighting check before warm-up; cold water on arrival.",
    },
  };
}

type SeedSpec = {
  reference: string;
  unitId: string;
  dayOffset: number;
  start: number;
  rackets?: number;
  addOns?: string[];
  promo?: string;
  rescheduled?: boolean;
  takenBy?: string;
  cancelled?: Cancellation;
};

/**
 * Seeds sample upcoming and historical bookings plus an Elite profile for
 * 01814758170 so /bookings demonstrates the full member experience out of the box.
 * Future slots target specific courts/days that avoid colliding with E2E booking suites.
 */
export function ensureDemoMember(store: BookingStore, now = new Date()) {
  const seeded = (globalMemberSeed.abgDemoMemberSeeded ??=
    new WeakSet<BookingStore>());
  if (seeded.has(store)) return;
  seeded.add(store);

  store.profiles ??= new Map();
  if (!store.profiles.has(DEMO_MEMBER_PHONE)) {
    store.profiles.set(DEMO_MEMBER_PHONE, createDemoEliteProfile());
  }

  const { date: today } = venueClock(now);
  const customer = {
    name: store.profiles.get(DEMO_MEMBER_PHONE)!.name,
    phone: DEMO_MEMBER_PHONE,
  };

  const specs: SeedSpec[] = [
    {
      reference: "ABG-PAD882",
      unitId: "padel-in-8",
      dayOffset: 2,
      start: 18 * 60 + 30,
      rackets: 2,
      addOns: ["padel-balls"],
      promo: "ARENA10",
    },
    {
      reference: "ABG-FUT439",
      unitId: "futsal-south-2",
      dayOffset: 1,
      start: 20 * 60,
      addOns: ["futsal-ball", "futsal-bibs"],
    },
    {
      reference: "ABG-BAD367",
      unitId: "badminton-10",
      dayOffset: -3,
      start: 19 * 60,
      addOns: ["badminton-rackets", "badminton-shuttles"],
      rescheduled: true,
    },
    {
      reference: "ABG-FTB528",
      unitId: "football-2",
      dayOffset: -8,
      start: 18 * 60,
      addOns: ["football-ball", "football-bibs"],
      takenBy: "desk-1",
    },
    {
      reference: "ABG-BSK745",
      unitId: "basketball-full",
      dayOffset: -14,
      start: 17 * 60,
      addOns: ["basketball-clock"],
    },
    {
      reference: "ABG-SQH634",
      unitId: "squash-3",
      dayOffset: -20,
      start: 17 * 60,
      addOns: ["squash-rackets"],
      cancelled: {
        at: now.getTime() - 21 * 86_400_000,
        by: "manager",
        reason: "Scheduled court resurfacing",
        refund: 2300,
      },
    },
  ];

  for (const spec of specs) {
    if (store.bookings.has(spec.reference)) continue;
    const unit = findUnit(spec.unitId);
    if (!unit) continue;
    const date = addDays(today, spec.dayOffset);
    const slot = {
      unitId: spec.unitId,
      date,
      start: spec.start,
      rackets: spec.rackets ?? 0,
      addOns: spec.addOns ?? [],
      promo: spec.promo,
    };
    // Guard against any clashing active booking on future dates.
    if (
      !spec.cancelled &&
      spec.dayOffset >= 0 &&
      activeBookings(store).some((b) => clash(slot, unit, b))
    ) {
      continue;
    }
    const { total } = quote(store.venue, slot);
    const booking: Booking = {
      ...slot,
      reference: spec.reference,
      holdId: randomUUID(),
      visitorId: randomUUID(),
      total,
      pricing: priceSnapshot(store.venue),
      customer,
      rescheduled: spec.rescheduled,
      takenBy: spec.takenBy,
      cancelled: spec.cancelled,
    };
    store.bookings.set(booking.reference, booking);
  }
}

/**
 * Deterministic verification token and QR payload for Gate Pass validation.
 * Re-computes cleanly even after a booking is rescheduled.
 */
export function gatePassVerification(
  booking: Pick<
    Booking,
    "reference" | "unitId" | "date" | "start" | "total" | "cancelled"
  >,
) {
  const digest = createHash("sha256")
    .update(
      `${booking.reference}|${booking.unitId}|${booking.date}|${booking.start}|${booking.total}`,
    )
    .digest("hex")
    .slice(0, 8)
    .toUpperCase();
  const status = booking.cancelled ? "VOID" : "PASS";
  return {
    token: `${digest.slice(0, 4)}-${digest.slice(4)}`,
    qrPayload: `ABG|${booking.reference}|${booking.unitId}|${booking.date}|${booking.start}|${status}|${digest}`,
  };
}
