"use server";

/** Anyone can post to these, so each one checks for an admin itself. */
import { refresh } from "next/cache";
import type { z } from "zod";

import { bookingStore as store } from "@/data/booking-store";
import * as admin from "@/features/staff/admin";
import * as schema from "@/features/staff/admin-schemas";
import { currentAdmin } from "@/features/staff/session";
import { runReminders, setThreshold } from "@/features/stadium/service";

async function run<T>(
  shape: z.ZodType<T>,
  input: unknown,
  apply: (data: T, adminId: string) => admin.Done,
): Promise<{ error: string } | { ok: true }> {
  const actor = await currentAdmin();
  if (!actor) return { error: "Only an admin can do that. Sign in again." };
  const request = shape.safeParse(input);
  if (!request.success) {
    return { error: "Something in that request was not right." };
  }
  const result = apply(request.data, actor.id);
  refresh();
  return result.ok ? { ok: true } : { error: result.error };
}

export async function addBlock(input: unknown) {
  return run(schema.block, input, (data, adminId) =>
    admin.addBlock(
      store,
      { ...data, unitId: data.unitId || undefined },
      new Date(),
      adminId,
    ),
  );
}

export async function removeBlock(input: unknown) {
  return run(schema.blockId, input, ({ id }) => admin.removeBlock(store, id));
}

export async function setUnitOpen(input: unknown) {
  return run(schema.unitOpen, input, ({ unitId, open }) =>
    admin.setUnitOpen(store, unitId, open, new Date()),
  );
}

export async function cancelBooking(input: unknown) {
  return run(schema.cancel, input, (data, adminId) =>
    admin.cancelBooking(store, data, adminId, new Date()),
  );
}

export async function moveBooking(input: unknown) {
  return run(schema.move, input, (data) =>
    admin.adminMove(store, data, new Date()),
  );
}

export async function saveRates(input: unknown) {
  return run(schema.rates, input, (data) => admin.setRates(store, data));
}

export async function addHoliday(input: unknown) {
  return run(schema.holiday, input, ({ date }) =>
    admin.addHoliday(store, date, new Date()),
  );
}

export async function removeHoliday(input: unknown) {
  return run(schema.holiday, input, ({ date }) =>
    admin.removeHoliday(store, date),
  );
}

export async function addStaff(input: unknown) {
  return run(schema.newStaff, input, (data) => admin.addStaff(store, data));
}

export async function setStaffActive(input: unknown) {
  return run(schema.staffActive, input, ({ staffId, active }, adminId) =>
    admin.setStaffActive(store, staffId, active, adminId),
  );
}

export async function setStadiumThreshold(input: unknown) {
  return run(schema.stadiumThreshold, input, ({ reference, hours }) =>
    setThreshold(store, reference, hours),
  );
}

/** Demo stand-in for a scheduler: queues the reminder emails now owed. */
export async function sendStadiumReminders(input: unknown) {
  return run(schema.stadiumReminders, input, () => {
    runReminders(store, new Date());
    return { ok: true };
  });
}
