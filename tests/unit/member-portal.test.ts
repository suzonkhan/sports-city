import { describe, expect, it } from "vitest";

import { createStore } from "@/data/booking-store";
import {
  DEMO_MEMBER_PHONE,
  ensureDemoMember,
  gatePassVerification,
} from "@/features/booking/member-demo";
import {
  getOrCreateProfile,
  updateMemberProfile,
} from "@/features/booking/profile";
import { profileSchema } from "@/features/booking/schemas";
import { bookingsFor } from "@/features/booking/service";
import { requestCode, verifyCode } from "@/features/booking/sign-in";

const now = new Date("2026-12-10T06:00:00Z");

describe("demo member 01814758170", () => {
  it("seeds elite profile and upcoming + previous bookings idempotently", () => {
    const store = createStore(() => false);
    ensureDemoMember(store, now);
    ensureDemoMember(store, now);

    const bookings = bookingsFor(store, DEMO_MEMBER_PHONE);
    expect(bookings.length).toBe(6);
    expect(bookings.some((b) => b.cancelled)).toBe(true);
    expect(bookings.some((b) => b.rescheduled)).toBe(true);
    expect(bookings.some((b) => Boolean(b.takenBy))).toBe(true);

    const profile = store.profiles.get(DEMO_MEMBER_PHONE);
    expect(profile?.memberTier).toBe("Elite");
    expect(profile?.memberId).toBe("ABG-ELT-8170");
  });

  it("generates deterministic Gate Pass QR payloads and marks cancelled void", () => {
    const store = createStore(() => false);
    ensureDemoMember(store, now);
    const active = store.bookings.get("ABG-PAD882")!;
    const cancelled = store.bookings.get("ABG-SQH634")!;

    const p1 = gatePassVerification(active);
    const p2 = gatePassVerification(active);
    expect(p1).toEqual(p2);
    expect(p1.qrPayload).toContain("|PASS|");
    expect(p1.token).toMatch(/^[A-F0-9]{4}-[A-F0-9]{4}$/);

    const voidPass = gatePassVerification(cancelled);
    expect(voidPass.qrPayload).toContain("|VOID|");
  });
});

describe("member profile management", () => {
  it("validates profile fields and normalizes emergency phone", () => {
    const parsed = profileSchema.parse({
      name: "  Club Member  ",
      email: "club@example.com",
      preferredSport: "padel",
      skillLevel: "Competitive",
      handedness: "Left-handed",
      emergencyContactName: "Emergency Contact",
      emergencyContactPhone: "+880 1814-758170",
      smsReminders: true,
      emailReceipts: true,
      courtSideNotes: "Prefer court 4",
    });
    expect(parsed.name).toBe("Club Member");
    expect(parsed.emergencyContactPhone).toBe("01814758170");

    expect(
      profileSchema.safeParse({
        name: "A",
        email: "",
        preferredSport: "",
        skillLevel: "",
        handedness: "",
        emergencyContactName: "",
        emergencyContactPhone: "",
        smsReminders: true,
        emailReceipts: false,
        courtSideNotes: "",
      }).success,
    ).toBe(false);

    expect(
      profileSchema.safeParse({
        name: "Valid Name",
        email: "not-an-email",
        preferredSport: "",
        skillLevel: "",
        handedness: "",
        emergencyContactName: "",
        emergencyContactPhone: "",
        smsReminders: true,
        emailReceipts: false,
        courtSideNotes: "",
      }).success,
    ).toBe(false);
  });

  it("updates profile for signed-in visitors and preserves name on re-sign-in", () => {
    const store = createStore(() => false);
    ensureDemoMember(store, now);

    const unauth = updateMemberProfile(
      store,
      "missing",
      profileSchema.parse({
        name: "Updated Demo",
        email: "",
        preferredSport: "futsal",
        skillLevel: "Club",
        handedness: "Right-handed",
        emergencyContactName: "",
        emergencyContactPhone: "",
        smsReminders: false,
        emailReceipts: true,
        courtSideNotes: "Water bottle",
      }),
      now,
    );
    expect(unauth.ok).toBe(false);

    const code = requestCode(
      store,
      "v1",
      { name: "ABG Elite Member", phone: DEMO_MEMBER_PHONE },
      now,
    );
    const verified = verifyCode(store, "v1", code, now);
    if (!verified.ok) throw new Error(verified.error);

    const saved = updateMemberProfile(
      store,
      verified.visitorId,
      profileSchema.parse({
        name: "Demo Captain",
        email: "captain@abg.example",
        preferredSport: "futsal",
        skillLevel: "Competitive",
        handedness: "Left-handed",
        emergencyContactName: "Coach",
        emergencyContactPhone: "01800000088",
        smsReminders: false,
        emailReceipts: true,
        courtSideNotes: "Court 2 preferred",
      }),
      now,
    );
    expect(saved.ok).toBe(true);
    expect(store.bookings.get("ABG-PAD882")?.customer.name).toBe(
      "Demo Captain",
    );

    const loaded = getOrCreateProfile(
      store,
      store.customers.get(verified.visitorId)!,
      now,
    );
    expect(loaded.email).toBe("captain@abg.example");
    expect(loaded.preferredSport).toBe("futsal");
  });
});
