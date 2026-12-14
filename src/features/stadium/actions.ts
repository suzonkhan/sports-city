"use server";

/** Anyone can post to these, so each one checks its input and its caller. */
import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import { bookingStore as store } from "@/data/booking-store";
import { stadiumSlots } from "@/data/stadium";
import { findUnit, getHold, holdGroup } from "@/features/booking/service";
import { readVisitorId } from "@/features/booking/visitor";
import {
  payHold,
  cancelStadiumDay,
  moveStadiumDay,
  payStadium,
} from "@/features/stadium/schemas";
import {
  cancelMatch,
  createStadiumBooking,
  payNext,
  rescheduleMatch,
} from "@/features/stadium/service";

const invalid = { error: "Something in that request was not right." };
const signIn = { error: "Confirm your mobile number first." };

/** Demo payment: no money moves and no card or wallet details are asked. */
export async function payStadiumHold(input: unknown) {
  const request = payHold.safeParse(input);
  if (!request.success) return invalid;
  const visitorId = await readVisitorId();
  const customer = store.customers.get(visitorId);
  if (!customer) return signIn;
  const now = new Date();
  const hold = getHold(store, request.data.holdId, visitorId, now);
  const group = hold ? holdGroup(store, hold) : [];
  const matches = group.flatMap((item) => {
    const slot = stadiumSlots.find((s) => s.start === item.start);
    return slot && findUnit(item.unitId)?.area === "field"
      ? [{ date: item.date, slotId: slot.id }]
      : [];
  });
  if (!hold || matches.length === 0 || matches.length !== group.length) {
    refresh();
    return { error: "Your 10 minutes ran out. Choose the session again." };
  }
  const result = createStadiumBooking(
    store,
    {
      customer,
      matches,
      shown: request.data.shown,
    },
    now,
  );
  if (!result.ok) {
    refresh();
    return { error: result.error };
  }
  for (const item of group) store.holds.delete(item.id);
  redirect(`/book/stadium/${result.booking.reference}`);
}

export async function payInstalment(input: unknown) {
  const request = payStadium.safeParse(input);
  if (!request.success) return invalid;
  const customer = store.customers.get(await readVisitorId());
  if (!customer) return signIn;
  const result = payNext(
    store,
    request.data.reference,
    customer.phone,
    new Date(),
    request.data.shown,
  );
  refresh();
  return result.ok ? { ok: true as const } : { error: result.error };
}

export async function moveDay(input: unknown) {
  const request = moveStadiumDay.safeParse(input);
  if (!request.success) return invalid;
  const customer = store.customers.get(await readVisitorId());
  if (!customer) return signIn;
  const result = rescheduleMatch(
    store,
    request.data,
    customer.phone,
    new Date(),
  );
  refresh();
  return result.ok ? { ok: true as const } : { error: result.error };
}

export async function cancelDay(input: unknown) {
  const request = cancelStadiumDay.safeParse(input);
  if (!request.success) return invalid;
  const customer = store.customers.get(await readVisitorId());
  if (!customer) return signIn;
  const result = cancelMatch(store, request.data, customer.phone, new Date());
  refresh();
  return result.ok ? { ok: true as const } : { error: result.error };
}
