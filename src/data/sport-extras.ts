/**
 * FAQs (and coaches where the venue offers coaching) for the non-padel sport
 * pages. Every answer comes from docs/BUSINESS_RULES.md or the sport's own
 * page data. Prices are not repeated here because admin can change them.
 * Coach names are invented samples: replace with real staff before launch.
 */

import type { Coach, Faq } from "@/data/padel-content";

export type SportExtras = { coaches?: Coach[]; faqs: Faq[] };

const holdAndMove: Faq[] = [
  {
    question: "Can I move my booking?",
    answer:
      "Yes, once, online, up to 24 hours before it starts, within the same sport. You pay any price difference. Bookings cannot be cancelled for a refund.",
  },
  {
    question: "How long is my slot held while I pay?",
    answer:
      "For 10 minutes. After that the slot is released and someone else can book it.",
  },
];

const bookAhead = (what: string): Faq => ({
  question: "How far ahead can I book?",
  answer: `Up to 14 days ahead. ${what} Booking and payment are both online; courts and fields are not booked by phone.`,
});

const enquiryFaqs = (sport: string): Faq[] => [
  {
    question: `Can I book ${sport} online?`,
    answer:
      "Not yet. This sport is enquiry only, so call our reception desk for details.",
  },
  {
    question: "When can I call?",
    answer: "The venue is open 8:00 AM to 11:00 PM every day.",
  },
  {
    question: "Where is it?",
    answer: "ABG Sports City, Block-N, Bashundhara Residential Area, Dhaka.",
  },
];

export const sportExtras: Record<string, SportExtras> = {
  futsal: {
    faqs: [
      bookAhead(
        "Slots are 1.5 hours, starting from 8:00 AM, ten a day, the last at 9:30 PM.",
      ),
      {
        question: "How many fields are there?",
        answer: "Six: four in the Main zone and two in the South Zone.",
      },
      {
        question: "Can I add a ball or bibs?",
        answer:
          "Yes. A match ball and bibs for two teams can be added at checkout.",
      },
      ...holdAndMove,
    ],
  },
  football: {
    faqs: [
      bookAhead("Slots are 2.5 hours: 8:00, 10:30, 1:00, 3:30, 6:00 and 8:30."),
      {
        question: "Are the fields floodlit?",
        answer:
          "Yes, both 11-a-side fields. The floodlit price applies from the 3:30 PM slot.",
      },
      {
        question: "Can I add a ball or bibs?",
        answer:
          "Yes. A match ball and bibs for two teams can be added at checkout.",
      },
      {
        question: "What about the football academy?",
        answer:
          "Academy enquiries are handled directly by the venue team. Call our desk.",
      },
      ...holdAndMove,
    ],
  },
  badminton: {
    faqs: [
      bookAhead("Courts are booked by the hour, from 8:00 AM to 10:00 PM."),
      {
        question: "How many courts are there?",
        answer: "Twelve indoor courts.",
      },
      {
        question: "Do I need my own rackets and shuttles?",
        answer:
          "No. A pair of rackets and a tube of shuttlecocks can be added at checkout.",
      },
      ...holdAndMove,
    ],
  },
  basketball: {
    faqs: [
      bookAhead("Hire is by the hour, from 8:00 AM to 10:00 PM."),
      {
        question: "Can I hire half the court?",
        answer:
          "Yes. Book the full court or one half. A full-court booking blocks both halves, and either half blocks the full court.",
      },
      {
        question: "Does the price change through the day?",
        answer:
          "Yes. Peak is 5:00 PM to 11:00 PM, and Friday, Saturday and holidays are charged as weekends. The rates are on this page.",
      },
      {
        question: "Can I add a ball or scoreboard?",
        answer:
          "Yes. An indoor match ball and a shot clock with scoreboard can be added at checkout.",
      },
      ...holdAndMove,
    ],
  },
  squash: {
    faqs: [
      bookAhead("Courts are booked by the hour, from 8:00 AM to 10:00 PM."),
      {
        question: "How many courts are there?",
        answer: "Three.",
      },
      {
        question: "Do I need my own rackets and balls?",
        answer:
          "No. A pair of rackets and a pair of squash balls can be added at checkout.",
      },
      ...holdAndMove,
    ],
  },
  swimming: {
    coaches: [
      {
        name: "Sample Coach A",
        role: "Kids academy coach",
        focus: "Group classes and small groups for children up to 12.",
      },
      {
        name: "Sample Coach B",
        role: "Adult academy coach",
        focus: "Group, small group and 1-to-1 sessions for adults.",
      },
      {
        name: "Sample Coach C",
        role: "Small group coach",
        focus: "Groups of 2 to 4 on set weekday sessions.",
      },
    ],
    faqs: [
      {
        question: "What do I need to bring?",
        answer:
          "A silicone cap and goggles are required, and synthetic swimwear only, no cotton. Shower before entering the pool.",
      },
      {
        question: "How do I arrange a visit or the academy?",
        answer:
          "1-hour pool slots can be booked online with an optional locker add-on. Wellness memberships and swimming academy spots are arranged by phone.",
      },
      {
        question: "What does the academy involve?",
        answer:
          "Eight one-hour sessions a month, two a week, in a group, a small group of 2 to 4, or 1-to-1. Kids are up to 12 years old.",
      },
      {
        question: "What does membership include?",
        answer:
          "The pool, sauna, steam room and jacuzzi, monthly, half-yearly or yearly.",
      },
      {
        question: "Are fees refundable?",
        answer:
          "No. Fees are non-refundable and non-transferable. Arrive 10 minutes before academy sessions.",
      },
    ],
  },
  cricket: {
    faqs: [
      bookAhead(
        "Nets are 1 hour from 8:00 AM to 10:00 PM; the Anvir Cricket Stadium is booked by the session.",
      ),
      {
        question: "What nets and stadium options are available?",
        answer:
          "7 indoor nets (BDT 3,500/hr), 10 outdoor nets (BDT 3,000/hr), 3 concrete nets (BDT 2,000/hr), and the Anvir Cricket Stadium (BDT 120,000 per session: Morning, Night or Day-night).",
      },
      {
        question: "Can I add a bowling machine?",
        answer:
          "Yes. An optional bowling machine (BDT 4,500/hr) can be added when booking an indoor net.",
      },
      ...holdAndMove,
    ],
  },
  boxing: { faqs: enquiryFaqs("boxing") },
};
