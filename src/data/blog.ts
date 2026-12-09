/**
 * Sample blog posts. Invented for the prototype: the venue has not supplied
 * any articles, so replace these before launch. Dates are plain calendar days.
 */

export type BlogPost = {
  slug: string;
  title: string;
  summary: string;
  /** ISO date. */
  date: string;
  category: string;
  image: string;
  imageAlt: string;
  /** Paragraphs, in order. */
  body: string[];
};

export const blogPosts: BlogPost[] = [
  {
    slug: "padel-for-beginners-your-first-match",
    title: "Padel for beginners: your first match",
    summary:
      "How scoring works, where to stand and the three shots to learn first.",
    date: "2026-12-02",
    category: "Learn",
    image: "/media/coaching.webp",
    imageAlt: "A coach with a player on court",
    body: [
      "Padel is played in doubles on an enclosed court. The walls are part of the game: a ball may bounce once on your side and then off the back or side wall before you hit it.",
      "Scoring follows tennis, with points called 15, 30 and 40. Serve underhand, from below the waist, into the diagonal box. Do not worry about the rules on your first visit; a relaxed rally teaches more than a rulebook.",
      "Start with three shots: a steady forehand and backhand from the baseline, a gentle volley at the net, and the lob, which sends the ball high over your opponents and buys you time to move forward.",
      "Book a 90-minute slot with friends, add a racket to your booking if you need one, and take a one-hour coaching session if you would like a guide through the first rallies.",
    ],
  },
  {
    slug: "indoor-or-outdoor-which-court-suits-you",
    title: "Indoor or outdoor: which court suits you?",
    summary: "A quick guide to choosing between our two kinds of double court.",
    date: "2026-11-24",
    category: "Guide",
    image: "/media/indoor-hall.webp",
    imageAlt: "The indoor hall with its seating",
    body: [
      "ABG Sports City has 12 indoor and 16 outdoor double courts. Both are booked in the same 90-minute slots, and the price for each is shown on the padel page.",
      "Choose indoor if you want a game that does not depend on the weather, or a quieter setting for a coaching session. Choose outdoor if you like open air and want the wider choice of courts: there are more of them, so a slot is easier to find at busy times.",
      "Not sure? Try one of each over two weeks. The booking page shows which courts are free for every slot, up to 14 days ahead.",
    ],
  },
  {
    slug: "racket-care-make-your-grip-and-strings-last",
    title: "Racket care: make your grip and strings last",
    summary: "Simple habits that keep a racket in good shape for longer.",
    date: "2026-11-15",
    category: "Tips",
    image: "/media/padel.webp",
    imageAlt: "A padel player reaching for a high ball",
    body: [
      "A padel racket is solid, with no strings, so most wear is to the grip and the frame edge. Replace the overgrip when it goes smooth or sticky; it is the cheapest upgrade you can make.",
      "Keep the racket in a cover, out of a hot car and away from direct sun, which can soften the foam inside. Wipe it down after play and let it dry before you pack it.",
      "If you only play now and then, you do not need to buy one. Rackets are for rent at the venue, per racket, per slot, and can be added when you book.",
    ],
  },
];

export function findPost(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}
