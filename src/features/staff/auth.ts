/**
 * Demo staff sign-in. One passcode, set on the server in STAFF_PASSCODE, opens
 * the invented accounts. Without it the staff area stays closed. Real accounts
 * with their own passwords must replace this before launch.
 */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

import type { BookingStore } from "@/data/booking-store";

const SESSION_HOURS = 12;
const MAX_FAILURES = 5;
const LOCK_MINUTES = 5;

/**
 * Serverless hosts (Netlify) run each request in a fresh instance, so an
 * in-memory session map is empty on the next request. The token therefore
 * carries its own proof: `staffId.expiresAt.signature`, signed with a key
 * derived from the server passcode.
 */
const sign = (body: string, secret: string) =>
  createHmac("sha256", `abg-staff-session:${secret}`)
    .update(body)
    .digest("base64url");

const serverSecret = () =>
  process.env.ADMIN_PASSCODE || process.env.STAFF_PASSCODE;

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
  const expiresAt = now.getTime() + SESSION_HOURS * 3_600_000;
  const body = `${account.id}.${expiresAt}`;
  const token = `${body}.${sign(body, expected)}`;
  store.staffSessions.set(token, { staffId: account.id, expiresAt });
  return { ok: true, token };
}

function verifiedSession(token: string, secret: string | undefined) {
  if (!secret) return undefined;
  const cut = token.lastIndexOf(".");
  if (cut < 1) return undefined;
  const body = token.slice(0, cut);
  const given = Buffer.from(token.slice(cut + 1));
  const wanted = Buffer.from(sign(body, secret));
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return undefined;
  }
  const split = body.lastIndexOf(".");
  const expiresAt = Number(body.slice(split + 1));
  if (split < 1 || !Number.isFinite(expiresAt)) return undefined;
  return { staffId: body.slice(0, split), expiresAt };
}

export function staffFor(
  store: BookingStore,
  token: string,
  now: Date,
  secret: string | undefined = serverSecret(),
) {
  const session =
    store.staffSessions.get(token) ?? verifiedSession(token, secret);
  if (!session || session.expiresAt <= now.getTime()) return undefined;
  return store.staff.find((item) => item.id === session.staffId && item.active);
}
