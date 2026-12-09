import { z } from "zod";

import { detailsSchema, slotSchema } from "@/features/booking/schemas";

export const staffSignInSchema = z.object({
  staffId: z.string().min(1).max(40),
  passcode: z.string().min(1, "Enter the passcode.").max(200),
});

export const walkInSchema = slotSchema
  .omit({ rescheduleOf: true, promo: true })
  .extend(detailsSchema.shape)
  .extend({ expected: z.int().min(0).optional() });

export const searchSchema = z.object({
  query: z
    .string()
    .trim()
    .min(3, "Type at least 3 characters.")
    .max(60, "Too long."),
});
