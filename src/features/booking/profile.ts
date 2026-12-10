import type {
  BookingStore,
  Customer,
  MemberProfile,
} from "@/data/booking-store";
import {
  createDemoEliteProfile,
  DEMO_MEMBER_NAME,
  DEMO_MEMBER_PHONE,
} from "@/features/booking/member-demo";
import { venueClock } from "@/features/booking/rules";
import type { ProfileFormValues } from "@/features/booking/schemas";

export function defaultProfile(customer: Customer, now: Date): MemberProfile {
  if (customer.phone === DEMO_MEMBER_PHONE) {
    const elite = createDemoEliteProfile(customer.phone);
    return { ...elite, name: customer.name || elite.name };
  }
  const { date } = venueClock(now);
  return {
    phone: customer.phone,
    name: customer.name,
    memberTier: "Standard",
    memberSince: date.slice(0, 7),
    memberId: `ABG-MEM-${customer.phone.slice(-4)}`,
    preferences: {
      smsReminders: true,
      emailReceipts: false,
    },
  };
}

export function getOrCreateProfile(
  store: BookingStore,
  customer: Customer,
  now: Date,
): MemberProfile {
  store.profiles ??= new Map();
  const existing = store.profiles.get(customer.phone);
  if (existing) return existing;
  const created = defaultProfile(customer, now);
  store.profiles.set(customer.phone, created);
  return created;
}

export function updateMemberProfile(
  store: BookingStore,
  visitorId: string,
  values: ProfileFormValues,
  now: Date,
): { ok: true; profile: MemberProfile } | { ok: false; error: string } {
  const customer = store.customers.get(visitorId);
  if (!customer) {
    return { ok: false, error: "Sign in to manage your profile." };
  }
  const current = getOrCreateProfile(store, customer, now);
  const next: MemberProfile = {
    ...current,
    name: values.name,
    email: values.email || undefined,
    preferredSport: values.preferredSport || undefined,
    skillLevel: values.skillLevel || undefined,
    handedness: values.handedness || undefined,
    emergencyContactName: values.emergencyContactName || undefined,
    emergencyContactPhone: values.emergencyContactPhone || undefined,
    customized: true,
    preferences: {
      smsReminders: values.smsReminders,
      emailReceipts: values.emailReceipts,
      courtSideNotes: values.courtSideNotes || undefined,
    },
  };
  store.profiles.set(customer.phone, next);
  customer.name = next.name;
  for (const booking of store.bookings.values()) {
    if (booking.customer.phone === customer.phone) {
      booking.customer = { ...booking.customer, name: next.name };
    }
  }
  return { ok: true, profile: next };
}

/** Syncs profile on sign-in without overwriting customized details. */
export function syncProfileOnSignIn(
  store: BookingStore,
  customer: Customer,
  now: Date,
): Customer {
  const profile = getOrCreateProfile(store, customer, now);
  if (profile.customized) {
    return { name: profile.name, phone: customer.phone };
  }
  if (
    customer.name &&
    (customer.phone !== DEMO_MEMBER_PHONE || customer.name !== DEMO_MEMBER_NAME)
  ) {
    profile.name = customer.name;
  }
  return { name: profile.name, phone: customer.phone };
}
