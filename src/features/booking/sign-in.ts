/**
 * Demo sign-in by mobile number. No text message is sent: the code is shown on
 * screen. Never log the number or the code.
 */
import { randomInt, randomUUID } from "node:crypto";

import type { BookingStore, Customer } from "@/data/booking-store";
import { syncProfileOnSignIn } from "@/features/booking/profile";

const CODE_MINUTES = 5;
const TRIES = 5;

export function requestCode(
  store: BookingStore,
  visitorId: string,
  customer: Customer,
  now: Date,
) {
  for (const [id, sent] of store.codes) {
    if (sent.expiresAt <= now.getTime()) store.codes.delete(id);
  }
  const code = String(randomInt(1_000_000)).padStart(6, "0");
  store.codes.set(visitorId, {
    ...customer,
    code,
    expiresAt: now.getTime() + CODE_MINUTES * 60_000,
    triesLeft: TRIES,
  });
  return code;
}

/**
 * On success the visitor gets a new id, so an id seen before sign-in is no use
 * afterwards. Their hold moves with them.
 */
export function verifyCode(
  store: BookingStore,
  visitorId: string,
  code: string,
  now: Date,
): { ok: true; visitorId: string } | { ok: false; error: string } {
  const sent = store.codes.get(visitorId);
  if (!sent || sent.expiresAt <= now.getTime() || sent.triesLeft < 1) {
    store.codes.delete(visitorId);
    return { ok: false, error: "That code has expired. Ask for a new one." };
  }
  if (sent.code !== code) {
    sent.triesLeft -= 1;
    return { ok: false, error: "That code is not right." };
  }
  const next = randomUUID();
  store.codes.delete(visitorId);
  const resolved = syncProfileOnSignIn(
    store,
    { name: sent.name, phone: sent.phone },
    now,
  );
  store.customers.set(next, resolved);
  for (const hold of store.holds.values()) {
    if (hold.visitorId === visitorId) hold.visitorId = next;
  }
  return { ok: true, visitorId: next };
}

/**
 * A new id, so nothing tied to the old one stays visible on a shared device.
 * A new booking's hold comes along; a move of the old person's booking does not.
 */
export function endSession(store: BookingStore, visitorId: string) {
  const next = randomUUID();
  store.customers.delete(visitorId);
  for (const [id, hold] of store.holds) {
    if (hold.visitorId !== visitorId) continue;
    if (hold.rescheduleOf) store.holds.delete(id);
    else hold.visitorId = next;
  }
  return next;
}
