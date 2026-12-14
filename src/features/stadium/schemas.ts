import { z } from "zod";

import { stadiumSlots } from "@/data/stadium";
import { referenceSchema } from "@/features/booking/schemas";
import { MAX_DAYS } from "@/features/stadium/policy";

const slotId = z.enum(stadiumSlots.map((slot) => slot.id));

export const payHold = z.object({
  holdId: z.uuid(),
  shown: z.int().min(0),
});

export const payStadium = z.object({
  reference: referenceSchema,
  shown: z.int().min(0),
});

export const dayIndex = z
  .int()
  .min(0)
  .max(MAX_DAYS - 1);

export const moveStadiumDay = z.object({
  reference: referenceSchema,
  index: dayIndex,
  date: z.iso.date(),
  slotId,
});

export const cancelStadiumDay = z.object({
  reference: referenceSchema,
  index: dayIndex,
});
