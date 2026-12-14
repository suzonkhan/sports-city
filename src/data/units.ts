/** Every court, half court and field that can be booked online. */
import type { RateKey } from "@/data/rates";

export const bookableSports = [
  { id: "futsal", name: "Futsal", slotMinutes: 90 },
  { id: "football", name: "Football", slotMinutes: 150 },
  { id: "padel", name: "Padel", slotMinutes: 90 },
  { id: "badminton", name: "Badminton", slotMinutes: 60 },
  { id: "basketball", name: "Basketball", slotMinutes: 60 },
  { id: "squash", name: "Squash", slotMinutes: 60 },
  { id: "swimming", name: "Swimming", slotMinutes: 60 },
  { id: "cricket", name: "Cricket", slotMinutes: 60 },
] as const;

export type BookableSportId = (typeof bookableSports)[number]["id"];

export type Unit = {
  id: string;
  sport: BookableSportId;
  name: string;
  /** Padel courts and cricket nets are filtered by area/surface. */
  area?: "indoor" | "outdoor" | "concrete" | "field";
  rate: RateKey;
  /** Optional duration override (the Anvir Cricket Stadium, sold at /book/stadium). */
  slotMinutes?: number;
  /** Floor space used. Units that share any cannot be booked together. */
  resources: string[];
};

function numbered(
  count: number,
  sport: BookableSportId,
  rate: RateKey,
  label: string,
  prefix: string = sport,
  area?: Unit["area"],
): Unit[] {
  return Array.from({ length: count }, (_, index) => {
    const id = `${prefix}-${index + 1}`;
    return {
      id,
      sport,
      rate,
      area,
      name: `${label} ${index + 1}`,
      resources: [id],
    };
  });
}

export const units: Unit[] = [
  ...numbered(4, "futsal", "futsal", "Main zone field", "futsal-main"),
  ...numbered(2, "futsal", "futsal", "South Zone field", "futsal-south"),
  ...numbered(2, "football", "footballDay", "South Zone field"),
  ...numbered(12, "padel", "padelIndoor", "Indoor court", "padel-in", "indoor"),
  ...numbered(
    16,
    "padel",
    "padelOutdoor",
    "Outdoor court",
    "padel-out",
    "outdoor",
  ),
  ...numbered(12, "badminton", "badminton", "Court"),
  {
    id: "basketball-full",
    sport: "basketball",
    name: "Full court",
    rate: "basketballFull",
    resources: ["basketball-a", "basketball-b"],
  },
  {
    id: "basketball-half-a",
    sport: "basketball",
    name: "Half court A",
    rate: "basketballHalf",
    resources: ["basketball-a"],
  },
  {
    id: "basketball-half-b",
    sport: "basketball",
    name: "Half court B",
    rate: "basketballHalf",
    resources: ["basketball-b"],
  },
  ...numbered(3, "squash", "squash", "Court"),
  {
    id: "swimming-1",
    sport: "swimming",
    name: "Main pool",
    rate: "swimming",
    resources: ["swimming-1"],
  },
  ...numbered(
    7,
    "cricket",
    "cricketIndoor",
    "Indoor net",
    "cricket-in",
    "indoor",
  ),
  ...numbered(
    10,
    "cricket",
    "cricketOutdoor",
    "Outdoor net",
    "cricket-out",
    "outdoor",
  ),
  ...numbered(
    3,
    "cricket",
    "cricketConcrete",
    "Concrete net",
    "cricket-con",
    "concrete",
  ),
  {
    id: "cricket-field-1",
    sport: "cricket",
    name: "Anvir Cricket Stadium",
    area: "field",
    rate: "stadiumSession",
    slotMinutes: 8 * 60,
    resources: ["cricket-field-1"],
  },
];
