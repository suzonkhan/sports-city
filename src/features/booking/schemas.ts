/** Input shapes, checked in the browser for help and on the server for real. */
import { z } from "zod";

import { MAX_RACKETS } from "@/features/booking/rules";

export const detailsSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(60, "Too long."),
  phone: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, "").replace(/^\+?88/, ""))
    .pipe(
      z
        .string()
        .regex(
          /^01[3-9]\d{8}$/,
          "Enter a Bangladeshi mobile number, 11 digits starting 01.",
        ),
    ),
});

export const codeSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Enter the 6 digits."),
});

export const referenceSchema = z.string().regex(/^ABG-[A-Z2-9]{6}$/);

export const slotSchema = z.object({
  unitId: z.string().max(40),
  date: z.iso.date(),
  start: z.int().min(0).max(1439),
  rackets: z.int().min(0).max(MAX_RACKETS),
  addOns: z.array(z.string().max(40)).max(10).optional(),
  promo: z.string().max(20).optional(),
  rescheduleOf: referenceSchema.optional(),
});

export const promoSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Enter a code.")
    .max(20, "That promo code is not valid.")
    .transform((value) => value.toUpperCase()),
});

export const idSchema = z.uuid();

export const amountSchema = z.int().min(0);
