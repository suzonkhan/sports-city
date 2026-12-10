"use server";

/** Anyone can post to these, so each one checks the staff session itself. */
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { bookingStore as store } from "@/data/booking-store";
import { assignBallBoy as assignBallBoyRule } from "@/features/staff/admin";
import { ballBoy as ballBoySchema } from "@/features/staff/admin-schemas";
import { signInStaff } from "@/features/staff/auth";
import {
  searchSchema,
  staffSignInSchema,
  walkInSchema,
} from "@/features/staff/schemas";
import { findBookings, walkIn } from "@/features/staff/service";
import {
  currentStaff,
  STAFF_COOKIE,
  staffToken,
} from "@/features/staff/session";

const invalid = { error: "Something in that request was not right." };
const signedOut = { error: "Sign in again." };

export async function staffSignIn(input: unknown) {
  const request = staffSignInSchema.safeParse(input);
  if (!request.success) return invalid;
  const result = signInStaff(
    store,
    request.data,
    process.env.ADMIN_PASSCODE || process.env.STAFF_PASSCODE,
    new Date(),
  );
  if (!result.ok) return { error: result.error };
  (await cookies()).set(STAFF_COOKIE, result.token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 12,
  });
  redirect("/admin");
}

export async function staffSignOut() {
  store.staffSessions.delete(await staffToken());
  (await cookies()).delete(STAFF_COOKIE);
}

export async function bookWalkIn(input: unknown) {
  const staff = await currentStaff();
  if (!staff) return signedOut;
  const request = walkInSchema.safeParse(input);
  if (!request.success) return invalid;
  const result = walkIn(store, request.data, staff.id, new Date());
  refresh();
  if (!result.ok) return { error: result.error };
  return {
    reference: result.booking.reference,
    total: result.booking.total,
  };
}

/** Posted rather than put in the address, so numbers stay out of logs. */
export async function searchBookings(input: unknown) {
  if (!(await currentStaff())) return signedOut;
  const request = searchSchema.safeParse(input);
  if (!request.success) return invalid;
  return { found: findBookings(store, request.data.query) };
}

export async function assignBallBoy(input: unknown) {
  const staff = await currentStaff();
  if (!staff) return signedOut;
  const request = ballBoySchema.safeParse(input);
  if (!request.success) return invalid;
  const result = assignBallBoyRule(store, request.data, new Date());
  refresh();
  return result.ok ? { ok: true } : { error: result.error };
}
