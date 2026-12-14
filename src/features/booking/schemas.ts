/** Input shapes, checked in the browser for help and on the server for real. */
import { z } from "zod";

import { bookableSports } from "@/data/units";
import { MAX_HOLD_SLOTS } from "@/features/booking/hold-limits";
import {
  MAX_FAMILIES,
  MAX_RACKETS,
  MAX_SWIMMERS,
} from "@/features/booking/rules";

const bdPhone = z
  .string()
  .transform((value) => value.replace(/[\s-]/g, "").replace(/^\+?88/, ""))
  .pipe(
    z
      .string()
      .regex(
        /^01[3-9]\d{8}$/,
        "Enter a Bangladeshi mobile number, 11 digits starting 01.",
      ),
  );

export const detailsSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(60, "Too long."),
  phone: bdPhone,
});

export const codeSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Enter the 6 digits."),
});

export const referenceSchema = z.string().regex(/^ABG-[A-Z2-9]{6}$/);

export const swimmersSchema = z.object({
  kids: z.int().min(0).max(MAX_SWIMMERS),
  adults: z.int().min(0).max(MAX_SWIMMERS),
  families: z.int().min(0).max(MAX_FAMILIES),
});

export const slotSchema = z.object({
  unitId: z.string().max(40),
  date: z.iso.date(),
  start: z.int().min(0).max(1439),
  rackets: z.int().min(0).max(MAX_RACKETS),
  swimmers: swimmersSchema.optional(),
  addOns: z.array(z.string().max(40)).max(10).optional(),
  promo: z.string().max(20).optional(),
  rescheduleOf: referenceSchema.optional(),
});

/** One or several days, each with its own slot, sharing the same extras. */
export const holdSchema = z.object({
  items: z
    .array(
      z.object({
        unitId: z.string().max(40),
        date: z.iso.date(),
        start: z.int().min(0).max(1439),
      }),
    )
    .min(1)
    .max(MAX_HOLD_SLOTS),
  rackets: z.int().min(0).max(MAX_RACKETS),
  swimmers: swimmersSchema.optional(),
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

const sportIds = bookableSports.map((s) => s.id) as [
  (typeof bookableSports)[number]["id"],
  ...(typeof bookableSports)[number]["id"][],
];

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(60, "Too long."),
  email: z
    .string()
    .trim()
    .max(100, "Email is too long.")
    .refine(
      (val) => val === "" || z.email().safeParse(val).success,
      "Enter a valid email address.",
    ),
  preferredSport: z.enum(["", ...sportIds]),
  skillLevel: z.enum(["", "Recreational", "Club", "Competitive"]),
  handedness: z.enum(["", "Right-handed", "Left-handed"]),
  emergencyContactName: z.string().trim().max(60, "Too long."),
  emergencyContactPhone: z
    .string()
    .transform((value) => value.replace(/[\s-]/g, "").replace(/^\+?88/, ""))
    .refine(
      (value) => value === "" || /^01[3-9]\d{8}$/.test(value),
      "Enter an 11-digit mobile number starting 01, or leave blank.",
    ),
  smsReminders: z.boolean(),
  emailReceipts: z.boolean(),
  courtSideNotes: z
    .string()
    .trim()
    .max(240, "Keep notes under 240 characters."),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
