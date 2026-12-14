/**
 * Starting court and field prices in whole BDT, from docs/BUSINESS_RULES.md.
 * The admin changes the live copy held in the store.
 */
type Banded = {
  weekday: { offPeak: number; peak: number };
  weekend: { offPeak: number; peak: number };
};

export type Rates = {
  futsal: number;
  footballDay: number;
  footballFloodlit: number;
  padelIndoor: number;
  padelOutdoor: number;
  badminton: number;
  squash: number;
  /** Adult pass; kid and family passes are priced beside it. */
  swimming: number;
  swimmingKid: number;
  swimmingFamily: number;
  cricketIndoor: number;
  cricketOutdoor: number;
  cricketConcrete: number;
  /** One Anvir Cricket Stadium session (morning, night or day-night). */
  stadiumSession: number;
  basketballFull: Banded;
  basketballHalf: Banded;
  /** Per racket, per padel slot. */
  racket: number;
};

export const defaultRates: Rates = {
  futsal: 5000,
  footballDay: 20000,
  footballFloodlit: 25000,
  padelIndoor: 8000,
  padelOutdoor: 5000,
  badminton: 2000,
  squash: 2000,
  swimming: 800,
  swimmingKid: 500,
  swimmingFamily: 2000,
  cricketIndoor: 3500,
  cricketOutdoor: 3000,
  cricketConcrete: 2000,
  stadiumSession: 120000,
  basketballFull: {
    weekday: { offPeak: 4000, peak: 5000 },
    weekend: { offPeak: 5000, peak: 6000 },
  },
  basketballHalf: {
    weekday: { offPeak: 2000, peak: 3000 },
    weekend: { offPeak: 3000, peak: 4000 },
  },
  racket: 250,
};

export type RateKey = Exclude<
  keyof Rates,
  "racket" | "swimmingKid" | "swimmingFamily"
>;

type Band = "weekday" | "weekend";
type Time = "offPeak" | "peak";
export type RatePath =
  | Exclude<keyof Rates, "basketballFull" | "basketballHalf">
  | `${"basketballFull" | "basketballHalf"}.${Band}.${Time}`;

export function rateAt(rates: Rates, path: RatePath) {
  return path
    .split(".")
    .reduce<unknown>(
      (value, key) => (value as Record<string, unknown>)[key],
      rates,
    ) as number;
}
