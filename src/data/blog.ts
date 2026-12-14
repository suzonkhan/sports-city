/**
 * Sample blog posts. Invented for the prototype: the venue has not supplied
 * any articles, so replace these before launch. Dates are plain calendar days.
 */
import type { BookableSportId } from "@/data/units";

export type BlogPost = {
  slug: string;
  title: string;
  summary: string;
  /** ISO date. */
  date: string;
  category: string;
  sport?: BookableSportId;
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
    sport: "padel",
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
    sport: "padel",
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
    sport: "padel",
    image: "/media/padel.webp",
    imageAlt: "A padel player reaching for a high ball",
    body: [
      "A padel racket is solid, with no strings, so most wear is to the grip and the frame edge. Replace the overgrip when it goes smooth or sticky; it is the cheapest upgrade you can make.",
      "Keep the racket in a cover, out of a hot car and away from direct sun, which can soften the foam inside. Wipe it down after play and let it dry before you pack it.",
      "If you only play now and then, you do not need to buy one. Rackets are for rent at the venue, per racket, per slot, and can be added when you book.",
    ],
  },
  {
    slug: "futsal-evening-slots-main-and-south-zone",
    title: "Futsal at ABG: Main zone vs South Zone",
    summary:
      "How our six artificial turf fields, 90-minute slots and team gear work.",
    date: "2026-12-12",
    category: "Guide",
    sport: "futsal",
    image: "/media/futsal.webp",
    imageAlt: "A futsal match on artificial turf",
    body: [
      "ABG Sports City has six futsal fields: four in the Main zone and two in the South Zone. Every field is booked in fixed 90-minute slots from 8:00 AM through the 9:30 PM kick-off.",
      "All six fields share the same flat rate of BDT 5,000 per slot, whether you play a morning session or under the evening lights. You can reserve up to 14 days ahead and hold multiple slots in a single checkout if your group wants a back-to-back game.",
      "Forgot kit? Add a match ball or bibs for two teams at checkout before you pay. If plans shift, an online booking can be rescheduled once up to 24 hours before kick-off.",
    ],
  },
  {
    slug: "anvir-cricket-stadium-and-net-practice-guide",
    title: "Cricket nets and the Anvir Cricket Stadium",
    summary:
      "Choosing between indoor, outdoor and concrete nets or booking full stadium sessions.",
    date: "2026-12-11",
    category: "Cricket",
    sport: "cricket",
    image: "/media/cricket-field.jpg",
    imageAlt: "Wooden cricket stumps set on the pitch",
    body: [
      "For focused batting and bowling practice, choose from 7 indoor nets, 10 outdoor nets and 3 concrete nets, all booked by the hour from 8:00 AM to 10:00 PM. Indoor nets also offer an optional bowling machine add-on during online booking.",
      "Squads and tournament organisers can book the Anvir Cricket Stadium directly online across three daily sessions: Morning (9:00 AM to 5:00 PM), Night (5:00 PM to 11:30 PM) and Day-night (9:00 PM to 11:30 PM).",
      "Stadium bookings support one to six sessions across any dates of your choosing, with instalment schedules shown clearly at checkout. Individual days can be moved or cancelled up to 48 hours before play.",
    ],
  },
  {
    slug: "pool-etiquette-gear-and-wellness-recovery",
    title: "Before you swim: passes, gear and recovery",
    summary:
      "What to bring for your 1-hour pool slot and how the wellness area works.",
    date: "2026-12-09",
    category: "Wellness",
    sport: "swimming",
    image: "/media/pool.webp",
    imageAlt: "The indoor swimming pool with marked lanes",
    body: [
      "One-hour pool sessions are booked online by selecting your time first and then choosing kids, adult or family passes (two parents and two kids). You can also add an on-site locker for your visit at checkout.",
      "To keep the water clean for every swimmer, a silicone cap and goggles are required, swimwear must be synthetic (no cotton), and everyone showers before entering the pool.",
      "Looking for regular training or recovery? Call our venue desk to ask about the swimming academy timetable or monthly, half-yearly and yearly memberships covering the pool, three jacuzzis, sauna and steam room.",
    ],
  },
  {
    slug: "full-court-5v5-or-half-court-3x3-basketball",
    title: "Full court 5v5 or half court 3x3: how to book",
    summary:
      "Understanding peak hours, weekend pricing and half-court availability.",
    date: "2026-12-06",
    category: "Guide",
    sport: "basketball",
    image: "/media/basketball.webp",
    imageAlt: "A player dribbling on the indoor court",
    body: [
      "Our indoor basketball floor can be booked either as a full court for 5v5 games or as Half court A or B for 3x3 runs and shooting practice. Booking one half leaves the other available, while booking the full court reserves both halves together.",
      "Weekday off-peak slots run from 8:00 AM until 5:00 PM at our lowest hourly rates. Evening slots from 5:00 PM onward, along with Friday and Saturday weekends and listed holidays, carry peak pricing.",
      "You can add an indoor match ball or the shot clock and scoreboard right at checkout to give weekend runs a league-night feel.",
    ],
  },
  {
    slug: "floodlit-11-a-side-football-match-night",
    title: "11-a-side football under the South Zone lights",
    summary: "What to know before booking a 2.5-hour full-pitch match at ABG.",
    date: "2026-11-29",
    category: "Football",
    sport: "football",
    image: "/media/football.webp",
    imageAlt: "Two players chasing the ball in front of the stands",
    body: [
      "Two full-size 11-a-side pitches sit in the South Zone and run in 2.5-hour slots starting at 8:00 AM, 10:30 AM, 1:00 PM, 3:30 PM, 6:00 PM and 8:30 PM.",
      "Daytime slots before 3:30 PM use the daytime rate, while bookings from the 3:30 PM slot onward include floodlights for dusk and night kick-offs.",
      "Squads can add a match ball or bibs for two teams at checkout, and apply promo code ARENA10 for 10% off the field hire.",
    ],
  },
  {
    slug: "indoor-racket-sports-badminton-and-squash",
    title: "Indoor badminton and squash: quick court guide",
    summary:
      "Twelve wind-free badminton courts and three squash courts open daily.",
    date: "2026-11-19",
    category: "Tips",
    sport: "badminton",
    image: "/media/badminton-court.jpg",
    imageAlt: "A feather shuttlecock resting on a green badminton court",
    body: [
      "Both badminton and squash run on clean one-hour slots from 8:00 AM to 10:00 PM every day, at BDT 2,000 per hour. With 12 indoor badminton courts and 3 squash courts, office groups and regular pairs can easily book adjacent courts at peak evening times.",
      "Playing indoors keeps badminton shuttles away from wind drift, and squash courts are ready right alongside the indoor complex.",
      "Travel light if you need to: pairs of rackets, tubes of shuttlecocks and pairs of squash balls can all be added directly during online checkout.",
    ],
  },
];

export function findPost(slug: string): BlogPost | undefined {
  return blogPosts.find((post) => post.slug === slug);
}
