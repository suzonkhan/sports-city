"use server";

/** Anyone can post to these, so each one checks its input and its caller. */
import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import { bookingStore as store } from "@/data/booking-store";
import {
  amountSchema,
  codeSchema,
  detailsSchema,
  idSchema,
  profileSchema,
  promoSchema,
  holdSchema,
} from "@/features/booking/schemas";
import { updateMemberProfile } from "@/features/booking/profile";
import {
  confirmGroup,
  createHolds,
  findUnit,
  getHold,
  holdGroup,
  promoPercent,
} from "@/features/booking/service";
import {
  endSession,
  requestCode,
  verifyCode,
} from "@/features/booking/sign-in";
import { readVisitorId, setVisitorId } from "@/features/booking/visitor";

const invalid = { error: "Something in that request was not right." };

/** Holds one slot, or one slot on each of several days, then goes to pay. */
export async function holdSlots(input: unknown) {
  const request = holdSchema.safeParse(input);
  if (!request.success) return invalid;
  const { items, ...extras } = request.data;
  const visitorId = (await readVisitorId()) || (await setVisitorId());
  const result = createHolds(
    store,
    items.map((item) => ({ ...extras, ...item })),
    visitorId,
    new Date(),
  );
  if (!result.ok) {
    refresh();
    return { error: result.error };
  }
  redirect(`/book/checkout/${result.holds[0].id}`);
}

/** For showing the discount; the code is checked again when holding. */
export async function checkPromo(input: unknown) {
  const entry = promoSchema.safeParse(input);
  const percent = entry.success ? promoPercent(entry.data.code) : 0;
  return entry.success && percent
    ? { code: entry.data.code, percent }
    : { error: "That promo code is not valid." };
}

/** Demo only: the code comes back to be shown, as no message is sent. */
export async function sendCode(input: unknown) {
  const details = detailsSchema.safeParse(input);
  if (!details.success) return invalid;
  const visitorId = (await readVisitorId()) || (await setVisitorId());
  return { code: requestCode(store, visitorId, details.data, new Date()) };
}

export async function checkCode(input: unknown) {
  const entry = codeSchema.safeParse(input);
  if (!entry.success) return invalid;
  const result = verifyCode(
    store,
    await readVisitorId(),
    entry.data.code,
    new Date(),
  );
  if (!result.ok) return { error: result.error };
  await setVisitorId(result.visitorId);
  refresh();
}

export async function signOut() {
  await setVisitorId(endSession(store, await readVisitorId()));
  refresh();
}

export async function saveProfile(input: unknown) {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? invalid.error,
    };
  }
  const visitorId = await readVisitorId();
  const result = updateMemberProfile(store, visitorId, parsed.data, new Date());
  if (!result.ok) return result;
  refresh();
  return result;
}

/** Demo payment: no money moves and no card or wallet details are asked. */
export async function payDemo(holdId: unknown, shown: unknown) {
  const id = idSchema.safeParse(holdId);
  const amount = amountSchema.safeParse(shown);
  if (!id.success || !amount.success) return invalid;
  const visitorId = await readVisitorId();
  const customer = store.customers.get(visitorId);
  if (!customer) return { error: "Confirm your mobile number first." };
  const result = confirmGroup(
    store,
    id.data,
    visitorId,
    customer,
    new Date(),
    amount.data,
  );
  if (!result.ok) {
    refresh();
    return { error: result.error };
  }
  redirect(`/book/confirmed/${result.bookings[0].reference}`);
}

export async function releaseHold(holdId: unknown) {
  const id = idSchema.safeParse(holdId);
  const hold =
    id.success && getHold(store, id.data, await readVisitorId(), new Date());
  if (hold) {
    for (const item of holdGroup(store, hold)) store.holds.delete(item.id);
    if (hold.rescheduleOf) {
      redirect(`/book/reschedule/${hold.rescheduleOf}?date=${hold.date}`);
    }
    redirect(`/book?sport=${findUnit(hold.unitId)!.sport}&date=${hold.date}`);
  }
  redirect("/book");
}
