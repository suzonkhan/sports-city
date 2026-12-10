/** Class names are written out in full so Tailwind can detect them. */
export const sports = [
  {
    id: "futsal",
    name: "Futsal",
    bookable: true,
    badge: "bg-sport-futsal-bg text-sport-futsal",
  },
  {
    id: "football",
    name: "Football",
    bookable: true,
    badge: "bg-sport-football-bg text-sport-football",
  },
  {
    id: "padel",
    name: "Padel",
    bookable: true,
    badge: "bg-sport-padel-bg text-sport-padel",
  },
  {
    id: "badminton",
    name: "Badminton",
    bookable: true,
    badge: "bg-sport-badminton-bg text-sport-badminton",
  },
  {
    id: "basketball",
    name: "Basketball",
    bookable: true,
    badge: "bg-sport-basketball-bg text-sport-basketball",
  },
  {
    id: "squash",
    name: "Squash",
    bookable: true,
    badge: "bg-sport-squash-bg text-sport-squash",
  },
  {
    id: "swimming",
    name: "Swimming & wellness",
    bookable: true,
    badge: "bg-sport-swimming-bg text-sport-swimming",
  },
  {
    id: "cricket",
    name: "Cricket",
    bookable: true,
    badge: "bg-sport-cricket-bg text-sport-cricket",
  },
] as const;

/**
 * Played at the venue but missing from the price document, so they are named
 * on the website as enquiry only.
 */
export const enquiryOnlySports = ["Boxing"] as const;

export type SportId = (typeof sports)[number]["id"];
