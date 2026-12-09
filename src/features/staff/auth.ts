/**
 * Demo staff sign-in. One passcode, set on the server in STAFF_PASSCODE, opens
 * the invented accounts. Without it the staff area stays closed. Real accounts
 * with their own passwords must replace this before launch.
 */
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";

import type { BookingStore } from "@/data/booking-store";

const SESSION_HOURS = 12;
const MAX_FAILURES = 5;
const LOCK_MINUTES = 5;

const digest = (value: string) => createHash("sha256").update(value).digest();

export function signInStaff(
  store: BookingStore,
  request: { staffId: string; passcode: string },
  expected: string | undefined,
  now: Date,
): { ok: true; token: string } | { ok: false; error: string } {
  if (!expected || expected.length < 8) {
    return { ok: false, error: "Staff sign-in is not set up on this server." };
  }
  const lock = store.staffLock;
  if (now.getTime() - lock.since >= LOCK_MINUTES * 60_000) lock.failures = 0;
  if (lock.failures >= MAX_FAILURES) {
    return { ok: false, error: "Too many tries. Wait five minutes." };
  }
  const account = store.staff.find(
    (item) => item.id === request.staffId && item.active,
  );
  if (
    !account ||
    !timingSafeEqual(digest(request.passcode), digest(expected))
  ) {
    if (lock.failures === 0) lock.since = now.getTime();
    lock.failures += 1;
    return { ok: false, error: "That passcode is not right." };
  }
  const token = randomUUID();
  store.staffSessions.set(token, {
    staffId: account.id,
    expiresAt: now.getTime() + SESSION_HOURS * 3_600_000,
  });
  return { ok: true, token };
}

export function staffFor(store: BookingStore, token: string, now: Date) {
  const session = store.staffSessions.get(token);
  if (!session || session.expiresAt <= now.getTime()) return undefined;
  return store.staff.find((item) => item.id === session.staffId && item.active);
}
