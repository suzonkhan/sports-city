/**
 * What each sport page shows, from docs/BUSINESS_RULES.md. Prices are whole
 * BDT. Nothing here may be claimed that the venue has not told us.
 */

import type { RatePath } from "@/data/rates";

export type PriceRow = {
  label: string;
  /** Length or period the price buys. */
  unit: string;
  /** A fixed price, or the court rate the admin can change. */
  price: number | RatePath;
};

export type PriceTable = {
  title: string;
  rows: PriceRow[];
  note?: string;
};

export type SportPage = {
  slug: string;
  name: string;
  /** No picture means the video has no suitable shot. */
  image?: string;
  imageAlt?: string;
  summary: string;
  /** Whether the sport is booked and paid for on the website. */
  online: boolean;
  facilities: { title: string; detail: string }[];
  slotTimes?: string;
  prices: PriceTable[];
  conditions?: string[];
};

const hourly = "Hourly from 8:00 AM, last slot 10:00 PM";
const ninety =
  "8:00, 9:30, 11:00, 12:30, 2:00, 3:30, 5:00, 6:30, 8:00 and 9:30";

export const padelCoaching: PriceTable = {
  title: "Padel coaching, 1 hour",
  rows: [
    { label: "1 person", unit: "1 hour", price: 7000 },
    { label: "2 people", unit: "1 hour", price: 11000 },
    { label: "3 people", unit: "1 hour", price: 13500 },
    { label: "4 people", unit: "1 hour", price: 16000 },
  ],
};

export const padelAcademy: PriceTable = {
  title: "Padel academy, 2 classes a week",
  rows: [
    { label: "Admission", unit: "Once", price: 10000 },
    { label: "Classes", unit: "Month", price: 5000 },
  ],
};

export const swimmingWalkIn: PriceTable = {
  title: "Walk-in swimming",
  rows: [
    { label: "Kids", unit: "1 hour", price: 500 },
    { label: "Adult", unit: "1 hour", price: "swimming" },
    { label: "Family pass: 2 parents, 2 kids", unit: "1 hour", price: 2000 },
    { label: "Locker", unit: "Visit", price: 100 },
  ],
};

export const membership: PriceTable = {
  title: "Membership: pool, sauna, steam and jacuzzi",
  rows: [
    { label: "Monthly", unit: "1 month", price: 6000 },
    { label: "Half-yearly", unit: "6 months", price: 30000 },
    { label: "Yearly", unit: "12 months", price: 45000 },
  ],
};

export const swimmingAcademy: PriceTable = {
  title: "Swimming academy, 8 one-hour sessions a month",
  rows: [
    { label: "Kids, group class", unit: "Month", price: 5000 },
    { label: "Kids, 2 to 4 people", unit: "Month", price: 8000 },
    { label: "Kids, 1-to-1", unit: "Month", price: 15000 },
    { label: "Adult, group class", unit: "Month", price: 6000 },
    { label: "Adult, 2 to 4 people", unit: "Month", price: 10000 },
    { label: "Adult, 1-to-1", unit: "Month", price: 18000 },
  ],
  note: "Kids are up to 12 years old.",
};

export const academyTimetable = [
  {
    day: "Friday and Saturday",
    sessions:
      "9–10 male, 10–11 kids, 11–12 female, 12–1 female, 3–4 female, 4–5 kids, 5–6 kids",
  },
  { day: "Sunday", sessions: "3–4 female and kids, 4–5 kids, 5–6 male" },
  { day: "Thursday", sessions: "3–4 female, 4–5 kids, 5–6 male" },
  { day: "Monday and Wednesday", sessions: "3–5 reserved for a school" },
  {
    day: "Small groups (2 to 4)",
    sessions:
      "Sunday 11–12 kids, 12–1 female. Monday 11–12 kids, 12–1 male. Thursday 11–12 female, 12–1 male",
  },
];

export const sportPages: SportPage[] = [
  {
    slug: "futsal",
    name: "Futsal",
    image: "/media/futsal.webp",
    imageAlt: "A futsal match on artificial turf",
    summary: "Six futsal fields, booked by the 90-minute slot.",
    online: true,
    facilities: [
      { title: "Main zone", detail: "4 fields" },
      { title: "South Zone", detail: "2 fields" },
      { title: "Slot length", detail: "1.5 hours" },
    ],
    slotTimes: ninety,
    prices: [
      {
        title: "Field hire",
        rows: [{ label: "Futsal field", unit: "1.5 hours", price: "futsal" }],
      },
    ],
  },
  {
    slug: "football",
    name: "Football",
    image: "/media/football.webp",
    imageAlt: "Two players chasing the ball in front of the stands",
    summary: "Two floodlit 11-a-side fields in the South Zone.",
    online: true,
    facilities: [
      { title: "Fields", detail: "2, 11-a-side" },
      { title: "Lighting", detail: "Floodlit" },
      { title: "Slot length", detail: "2.5 hours" },
    ],
    slotTimes: "8:00, 10:30, 1:00, 3:30, 6:00 and 8:30",
    prices: [
      {
        title: "Field hire",
        rows: [
          {
            label: "Without floodlight",
            unit: "2.5 hours",
            price: "footballDay",
          },
          {
            label: "With floodlight",
            unit: "2.5 hours",
            price: "footballFloodlit",
          },
        ],
        note: "Provisional prices. The floodlight price applies from the 3:30 PM slot.",
      },
    ],
  },
  {
    slug: "padel",
    name: "Padel",
    image: "/media/padel.webp",
    imageAlt: "A padel player reaching for a high ball",
    summary: "Indoor and outdoor courts, coaching and an academy.",
    online: true,
    facilities: [
      { title: "Indoor", detail: "12 double courts" },
      { title: "Outdoor", detail: "16 double courts" },
      { title: "Outdoor singles", detail: "2 courts, call to ask" },
      { title: "Rackets", detail: "For rent" },
    ],
    slotTimes: ninety,
    prices: [
      {
        title: "Court hire",
        rows: [
          {
            label: "Indoor court",
            unit: "1.5 hours",
            price: "padelIndoor",
          },
          {
            label: "Outdoor court",
            unit: "1.5 hours",
            price: "padelOutdoor",
          },
          {
            label: "Racket rental",
            unit: "Per racket, per slot",
            price: "racket",
          },
        ],
      },
      padelCoaching,
      padelAcademy,
    ],
  },
  {
    slug: "badminton",
    name: "Badminton",
    image: "/media/badminton-court.jpg",
    imageAlt: "A feather shuttlecock resting on a green badminton court",
    summary: "Twelve indoor courts, booked by the hour.",
    online: true,
    facilities: [
      { title: "Courts", detail: "12 indoor" },
      { title: "Slot length", detail: "1 hour" },
    ],
    slotTimes: hourly,
    prices: [
      {
        title: "Court hire",
        rows: [
          { label: "Badminton court", unit: "1 hour", price: "badminton" },
        ],
      },
    ],
  },
  {
    slug: "basketball",
    name: "Basketball",
    image: "/media/basketball.webp",
    imageAlt: "A player dribbling on the indoor court",
    summary: "One indoor court, hired whole or by the half.",
    online: true,
    facilities: [
      { title: "Court", detail: "1 indoor" },
      { title: "Hire", detail: "Full court or half" },
      { title: "Slot length", detail: "1 hour" },
    ],
    slotTimes: hourly,
    prices: [
      {
        title: "Full court",
        rows: [
          {
            label: "Weekday, before 5 PM",
            unit: "1 hour",
            price: "basketballFull.weekday.offPeak",
          },
          {
            label: "Weekday, from 5 PM",
            unit: "1 hour",
            price: "basketballFull.weekday.peak",
          },
          {
            label: "Weekend, before 5 PM",
            unit: "1 hour",
            price: "basketballFull.weekend.offPeak",
          },
          {
            label: "Weekend, from 5 PM",
            unit: "1 hour",
            price: "basketballFull.weekend.peak",
          },
        ],
      },
      {
        title: "Half court",
        rows: [
          {
            label: "Weekday, before 5 PM",
            unit: "1 hour",
            price: "basketballHalf.weekday.offPeak",
          },
          {
            label: "Weekday, from 5 PM",
            unit: "1 hour",
            price: "basketballHalf.weekday.peak",
          },
          {
            label: "Weekend, before 5 PM",
            unit: "1 hour",
            price: "basketballHalf.weekend.offPeak",
          },
          {
            label: "Weekend, from 5 PM",
            unit: "1 hour",
            price: "basketballHalf.weekend.peak",
          },
        ],
        note: "Provisional prices. The weekend is Friday and Saturday; holidays are charged as weekends.",
      },
    ],
  },
  {
    slug: "squash",
    name: "Squash",
    image: "/media/squash.webp",
    imageAlt: "A squash player waiting for the return",
    summary: "Three squash courts, booked by the hour.",
    online: true,
    facilities: [
      { title: "Courts", detail: "3" },
      { title: "Slot length", detail: "1 hour" },
    ],
    slotTimes: hourly,
    prices: [
      {
        title: "Court hire",
        rows: [{ label: "Squash court", unit: "1 hour", price: "squash" }],
      },
    ],
  },
  {
    slug: "swimming",
    name: "Swimming",
    image: "/media/pool.webp",
    imageAlt: "The indoor swimming pool with marked lanes",
    summary:
      "One-hour pool slots booked online, plus jacuzzis, sauna, steam room and a swimming academy.",
    online: true,
    facilities: [
      { title: "Pool", detail: "1" },
      { title: "Jacuzzis", detail: "3" },
      { title: "Sauna", detail: "1" },
      { title: "Steam room", detail: "1" },
    ],
    slotTimes: hourly,
    prices: [swimmingWalkIn, membership, swimmingAcademy],
    conditions: [
      "Silicone cap and goggles are required.",
      "Synthetic swimwear only, no cotton.",
      "Shower before entering the pool.",
      "Fees are non-refundable and non-transferable.",
      "Arrive 10 minutes before academy sessions.",
    ],
  },
  {
    slug: "cricket",
    name: "Cricket",
    image: "/media/cricket-field.jpg",
    imageAlt: "Wooden cricket stumps set on the pitch",
    summary:
      "7 indoor nets, 10 outdoor nets, 3 concrete nets (1-hour slots) and the Anvir Cricket Stadium (three sessions a day).",
    online: true,
    facilities: [
      { title: "Indoor nets", detail: "7 (bowling machine optional)" },
      { title: "Outdoor nets", detail: "10" },
      { title: "Concrete nets", detail: "3" },
      { title: "Anvir Cricket Stadium", detail: "1 (3 sessions a day)" },
    ],
    slotTimes: `${hourly}; Anvir Cricket Stadium: Morning 9:00 AM to 5:00 PM, Night 5:00 PM to 11:30 PM, Day-night 9:00 PM to 11:30 PM`,
    prices: [
      {
        title: "Cricket net hire",
        rows: [
          { label: "Indoor net", unit: "1 hour", price: "cricketIndoor" },
          { label: "Outdoor net", unit: "1 hour", price: "cricketOutdoor" },
          { label: "Concrete net", unit: "1 hour", price: "cricketConcrete" },
          {
            label: "Bowling machine (indoor net)",
            unit: "1 hour",
            price: 4500,
          },
        ],
      },
      {
        title: "Anvir Cricket Stadium hire",
        rows: [
          {
            label: "Anvir Cricket Stadium",
            unit: "Per session",
            price: "stadiumSession",
          },
        ],
      },
    ],
  },
  {
    slug: "boxing",
    name: "Boxing",
    image: "/media/boxing-hero.jpg",
    imageAlt: "Black leather boxing gloves resting on the canvas",
    summary: "Boxing takes place at the venue. Call us for details.",
    online: false,
    facilities: [],
    prices: [],
  },
];
