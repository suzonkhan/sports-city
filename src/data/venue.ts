/**
 * Public facts about the venue, from docs/BUSINESS_RULES.md.
 * Prices marked "provisional" still need the venue to confirm them.
 */
import type { SportId } from "@/config/sports";
import type { RatePath } from "@/data/rates";

export type SportFacts = {
  id: SportId;
  name: string;
  image: string;
  imageAlt: string;
  courts: string;
  slot: string;
  /** Shown as written unless the sport has rates the admin can change. */
  price: string;
  rates?: RatePath[];
  note?: string;
  bookable: boolean;
};

export const sportFacts: SportFacts[] = [
  {
    id: "futsal",
    name: "Futsal",
    image: "/media/futsal.webp",
    imageAlt: "A futsal match on artificial turf",
    courts: "6 fields",
    slot: "1.5 hours",
    price: "BDT 5,000",
    rates: ["futsal"],
    bookable: true,
  },
  {
    id: "football",
    name: "Football",
    image: "/media/football.webp",
    imageAlt: "Two players chasing the ball in front of the stands",
    courts: "2 floodlit 11-a-side",
    slot: "2.5 hours",
    price: "From BDT 20,000",
    rates: ["footballDay", "footballFloodlit"],
    note: "Football prices are provisional.",
    bookable: true,
  },
  {
    id: "padel",
    name: "Padel",
    image: "/media/padel.webp",
    imageAlt: "A padel player reaching for a high ball",
    courts: "12 indoor, 16 outdoor",
    slot: "1.5 hours",
    price: "From BDT 5,000",
    rates: ["padelIndoor", "padelOutdoor"],
    bookable: true,
  },
  {
    id: "badminton",
    name: "Badminton",
    image: "/media/indoor-hall.webp",
    imageAlt: "The indoor hall with its seating",
    courts: "12 indoor courts",
    slot: "1 hour",
    price: "BDT 2,000",
    rates: ["badminton"],
    bookable: true,
  },
  {
    id: "basketball",
    name: "Basketball",
    image: "/media/basketball.webp",
    imageAlt: "A player dribbling on the indoor court",
    courts: "1 court, full or half",
    slot: "1 hour",
    price: "From BDT 2,000",
    rates: [
      "basketballHalf.weekday.offPeak",
      "basketballHalf.weekday.peak",
      "basketballHalf.weekend.offPeak",
      "basketballHalf.weekend.peak",
    ],
    note: "Basketball prices are provisional.",
    bookable: true,
  },
  {
    id: "squash",
    name: "Squash",
    image: "/media/squash.webp",
    imageAlt: "A squash player waiting for the return",
    courts: "3 courts",
    slot: "1 hour",
    price: "BDT 2,000",
    rates: ["squash"],
    bookable: true,
  },
  {
    id: "swimming",
    name: "Swimming",
    image: "/media/pool.webp",
    imageAlt: "The indoor swimming pool with marked lanes",
    courts: "Pool, jacuzzi, sauna, steam",
    slot: "1 hour walk-in",
    price: "From BDT 500",
    bookable: false,
  },
];

export const venueNumbers = [
  { value: 28, label: "Padel double courts" },
  { value: 6, label: "Futsal fields" },
  { value: 2, label: "Full-size football fields" },
  { value: 15, label: "Hours open every day" },
];

export const programmes = [
  {
    name: "Pool and wellness",
    href: "/membership",
    image: "/media/pool.webp",
    imageAlt: "The indoor swimming pool",
    lines: [
      "Adults BDT 800 an hour, kids BDT 500",
      "Membership from BDT 6,000 a month",
    ],
  },
  {
    name: "Swimming academy",
    href: "/academy#swimming",
    image: "/media/swimmer.webp",
    imageAlt: "A swimmer training in the pool",
    lines: [
      "8 one-hour sessions a month",
      "Group class: kids BDT 5,000, adults BDT 6,000",
    ],
  },
  {
    name: "Padel coaching",
    href: "/academy#padel",
    image: "/media/coaching.webp",
    imageAlt: "A player practising a padel shot",
    lines: [
      "One hour of coaching from BDT 7,000",
      "Academy BDT 5,000 a month, admission BDT 10,000",
    ],
  },
];
