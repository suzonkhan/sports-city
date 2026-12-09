/**
 * Sample content for the padel page. Everything here is invented for the
 * prototype: replace it with the venue's own photos, quotes and facts before
 * launch. Names are made up and match no real person.
 */

export type Feature = { title: string; text: string };

export const padelFeatures: { left: Feature[]; right: Feature[] } = {
  left: [
    {
      title: "Easy to reach",
      text: "In Block-N of Bashundhara Residential Area, with the other courts and fields of the venue on the same site.",
    },
    {
      title: "Indoor and outdoor courts",
      text: "12 indoor and 16 outdoor double courts, so there is usually a court that suits your group.",
    },
    {
      title: "Rackets for rent",
      text: "Arrive without gear. Add rackets to your booking, per racket, per slot.",
    },
  ],
  right: [
    {
      title: "Coaching for every level",
      text: "One-hour sessions for one to four people, from first rally to match play.",
    },
    {
      title: "A weekly academy",
      text: "Two classes a week with a monthly fee, for players who want to keep improving.",
    },
    {
      title: "Booking in a minute",
      text: "Pick a 90-minute slot up to 14 days ahead and pay online.",
    },
  ],
};

export type GalleryPhoto = {
  src: string;
  alt: string;
  /** Crop focus so repeated stills look different. */
  position: string;
};

/** Stills from the venue video stand in for real photos. */
export const padelGallery: GalleryPhoto[] = [
  {
    src: "/media/padel.webp",
    alt: "A padel player reaching for a high ball",
    position: "center",
  },
  {
    src: "/media/coaching.webp",
    alt: "A coaching session on court",
    position: "center",
  },
  {
    src: "/media/indoor-hall.webp",
    alt: "The indoor hall with its seating",
    position: "left",
  },
  {
    src: "/media/venue-night.webp",
    alt: "The venue lit up at night",
    position: "center",
  },
  {
    src: "/media/padel.webp",
    alt: "A close view of a padel rally",
    position: "right bottom",
  },
  {
    src: "/media/basketball.webp",
    alt: "The indoor court next door",
    position: "center",
  },
];

export type Testimonial = { quote: string; name: string; role: string };

export const padelTestimonials: Testimonial[] = [
  {
    quote:
      "Booked our Friday game in under a minute. Courts were ready on time.",
    name: "Sample Player A",
    role: "Weekly regular",
  },
  {
    quote:
      "The indoor courts are great in the monsoon, and the coaching helped our whole group.",
    name: "Sample Player B",
    role: "Office team captain",
  },
  {
    quote: "I had never held a racket. After two coached hours I was rallying.",
    name: "Sample Player C",
    role: "First-time player",
  },
  {
    quote: "Easy to rent rackets and pay online. No calls, no waiting.",
    name: "Sample Player D",
    role: "Weekend player",
  },
];

export type PadelEvent = {
  title: string;
  /** ISO date. */
  date: string;
  time: string;
  detail: string;
};

/** Sample events: invented, not a schedule the venue has announced. */
export const padelEvents: PadelEvent[] = [
  {
    title: "Friday doubles night",
    date: "2026-12-18",
    time: "8:00 PM",
    detail:
      "Friendly rotating doubles for all levels. Come alone or with a partner.",
  },
  {
    title: "Beginner clinic",
    date: "2026-12-26",
    time: "5:00 PM",
    detail: "A coached introduction to the basics, with rackets provided.",
  },
  {
    title: "New Year mixed tournament",
    date: "2027-01-08",
    time: "9:30 AM",
    detail: "A one-day mixed doubles knockout on the indoor courts.",
  },
];
