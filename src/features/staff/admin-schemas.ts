import { z } from "zod";

import { bookableSports } from "@/data/units";
import { referenceSchema } from "@/features/booking/schemas";

const minutes = z.int().min(0).max(1440);
const reason = z.string().trim().min(2, "Say why.").max(100, "Too long.");
const date = z.iso.date("Choose a date.");
const price = z
  .int("Whole taka only.")
  .min(1, "Enter a price.")
  .max(1_000_000, "Too high.");
const bands = z.object({
  weekday: z.object({ offPeak: price, peak: price }),
  weekend: z.object({ offPeak: price, peak: price }),
});

export const block = z.object({
  sport: z.enum(bookableSports.map((sport) => sport.id)),
  /** Empty for every court. */
  unitId: z.string().max(40),
  date,
  from: minutes,
  to: minutes,
  reason,
});

export const blockId = z.object({ id: z.uuid() });

export const unitOpen = z.object({
  unitId: z.string().max(40),
  open: z.boolean(),
});

export const cancel = z.object({
  reference: referenceSchema,
  reason,
  refund: z.int("Whole taka only.").min(0, "Enter 0 or more."),
});

export const move = z.object({
  reference: referenceSchema,
  unitId: z.string().max(40),
  date,
  start: minutes,
});

export const ballBoy = z.object({
  unitId: z.string().max(40),
  date,
  start: minutes,
  /** Empty to take the ball boy off. */
  ballBoyId: z.string().max(40),
});

export const rates = z.object({
  futsal: price,
  footballDay: price,
  footballFloodlit: price,
  padelIndoor: price,
  padelOutdoor: price,
  badminton: price,
  squash: price,
  swimming: price,
  swimmingKid: price,
  swimmingFamily: price,
  cricketIndoor: price,
  cricketOutdoor: price,
  cricketConcrete: price,
  stadiumSession: price,
  basketballFull: bands,
  basketballHalf: bands,
  racket: price,
});

export const holiday = z.object({ date });

export const newStaff = z.object({
  name: z.string().trim().min(2, "Enter a name.").max(40, "Too long."),
  role: z.enum(["front-desk", "admin"]),
});

export const staffActive = z.object({
  staffId: z.string().min(1).max(40),
  active: z.boolean(),
});

export const stadiumThreshold = z.object({
  reference: referenceSchema,
  hours: z.int().min(1).max(336),
});

export const stadiumReminders = z.object({});
