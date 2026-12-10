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
  {
    quote: "Booked the 9:30 slot after work. Lights on, court clean, no wait.",
    name: "Sample Player E",
    role: "After-work regular",
  },
  {
    quote: "Our group of eight rotated through two courts and nobody sat out.",
    name: "Sample Player F",
    role: "Friends group",
  },
  {
    quote:
      "My serve finally clicked after the academy block. Worth every class.",
    name: "Sample Player G",
    role: "Academy student",
  },
  {
    quote: "Rescheduled online the night before. Took ten seconds.",
    name: "Sample Player H",
    role: "Weekly regular",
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

export type Coach = { name: string; role: string; focus: string };

/** Sample coaches: invented names, not real staff. */
export const padelCoaches: Coach[] = [
  {
    name: "Sample Coach A",
    role: "Head coach",
    focus: "Footwork, wall play and match tactics for club players.",
  },
  {
    name: "Sample Coach B",
    role: "Beginner coach",
    focus: "First rackets, safe basics and your first rally.",
  },
  {
    name: "Sample Coach C",
    role: "Academy coach",
    focus: "Weekly structured classes for juniors and adults.",
  },
];

export type Faq = { question: string; answer: string };

export const padelFaqs: Faq[] = [
  {
    question: "How far ahead can I book a court?",
    answer: "Up to 14 days ahead, in 90-minute slots, on this website.",
  },
  {
    question: "Do I need my own racket?",
    answer:
      "No. Rackets are for rent, per racket, per slot, and can be added at checkout.",
  },
  {
    question: "Can I change my booking?",
    answer:
      "Yes. A court booking can be rescheduled online once, up to 24 hours before the start time.",
  },
  {
    question: "Indoor or outdoor, which should I pick?",
    answer:
      "Both are double courts. Indoor is out of the weather; outdoor is open-air and priced differently.",
  },
  {
    question: "How do I arrange coaching or the academy?",
    answer:
      "Call us. Coaching and academy places are arranged by phone, not online.",
  },
  {
    question: "How long is my slot held while I pay?",
    answer:
      "For 10 minutes. After that it is released and someone else can book it.",
  },
  {
    question: "Do you take beginners?",
    answer:
      "Always. Ask about our beginner clinics and a coached first session.",
  },
];
