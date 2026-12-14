/**
 * Sample landing-page content for all non-padel sport pages, mirroring the
 * section structure of src/features/sports/padel-landing.tsx.
 * Padel keeps its own content in src/data/padel-content.ts.
 * Sample quotes, galleries and community cards are invented for the prototype:
 * replace them with real venue photos and reviews before launch.
 */

import { siteConfig } from "@/config/site";
import type { Feature, Testimonial } from "@/data/padel-content";

export type SportStat = { label: string; value: number };

export type CloudCardData = {
  src: string;
  x: number;
  y: number;
  start: number;
  position?: string;
  cutout?: boolean;
};

export type GalleryItemData = {
  src: string;
  alt: string;
  position?: string;
  video?: string;
};

export type SportPriceCardMeta = {
  meta: string;
  title?: string;
  priceLabel: string;
  anchorUnit: string;
  summary: string;
  highlights: string[];
};

export type SportLandingContent = {
  heroTitle: string;
  heroSummary: string;
  features: {
    eyebrow: string;
    title: string;
    intro: string;
    image: string;
    imageAlt: string;
    left: Feature[];
    right: Feature[];
  };
  stats?: SportStat[];
  community: {
    eyebrow: string;
    title: string;
    text: string;
    cards: CloudCardData[];
  };
  gallery: {
    title: string;
    text: string;
    photos: GalleryItemData[];
  };
  prices?: {
    title: string;
    intro: string;
    cards: SportPriceCardMeta[];
    policyNote: string;
  };
  reviews: {
    title: string;
    lead: string;
    items: Testimonial[];
  };
  videoCta: {
    title: string;
    text: string;
  };
};

type CloudSlot = Omit<CloudCardData, "src">;

const cloudSlots: CloudSlot[] = [
  { x: -0.62, y: -0.55, start: -0.55 },
  { x: 0.6, y: -0.4, start: -0.45 },
  { x: -0.8, y: 0.25, start: -0.35, cutout: true },
  { x: 0.75, y: 0.5, start: -0.25 },
  { x: -0.35, y: 0.85, start: -0.15 },
  { x: 0.25, y: -0.75, start: 0.05, position: "right bottom" },
  { x: 0.9, y: -0.1, start: 0.15, cutout: true },
  { x: -0.55, y: 0.55, start: 0.25 },
  { x: 0.4, y: 0.2, start: 0.35, position: "left" },
  { x: -0.9, y: -0.3, start: 0.45 },
  { x: 0.1, y: 0.95, start: 0.5 },
  { x: 0.55, y: 0.75, start: 0.55 },
];

/** Maps a sport's photo pool + player cutout into the 12-card cloud layout. */
function buildCommunityCards(
  photos: string[],
  cutoutSrc: string,
): CloudCardData[] {
  let photoIndex = 0;
  return cloudSlots.map((slot) => {
    if (slot.cutout) {
      return { ...slot, src: cutoutSrc };
    }
    const src = photos[photoIndex % photos.length];
    photoIndex += 1;
    return { ...slot, src };
  });
}

/** Interleaves 6 sport photos with 3 looping video tiles for the 9-spot GalleryMap. */
function buildGalleryItems(
  photos: GalleryItemData[],
  videoPoster: string,
  videoLabel: string,
): GalleryItemData[] {
  return [
    ...photos.slice(0, 3),
    {
      src: videoPoster,
      alt: `${videoLabel} clip from the venue video`,
      video: siteConfig.heroVideo,
      position: "20% 50%",
    },
    ...photos.slice(3, 5),
    {
      src: videoPoster,
      alt: `${videoLabel} clip from the venue video, wider view`,
      video: siteConfig.heroVideo,
      position: "70% 40%",
    },
    photos[5] ?? photos[0],
    {
      src: videoPoster,
      alt: `${videoLabel} clip from the venue video, close view`,
      video: siteConfig.heroVideo,
      position: "50% 70%",
    },
  ];
}

const sampleReviews = (
  label: string,
  entries: [string, string][],
): Testimonial[] =>
  entries.map(([quote, role], i) => ({
    quote,
    name: `Sample ${label} ${String.fromCharCode(65 + i)}`,
    role,
  }));

const galleryDragHint =
  "Tap a photo or use the zoom button, then drag to wander through the venue.";

export const sportLandingContent: Record<string, SportLandingContent> = {
  futsal: {
    heroTitle: "Futsal at ABG Sports City",
    heroSummary:
      "Six artificial turf fields across the Main zone and South Zone, 90-minute slots and optional match gear. Book online in a minute.",
    features: {
      eyebrow: "Why play here",
      title: "Built for players",
      intro: "What you get on a futsal visit to ABG Sports City.",
      image: "/media/futsal-player.png",
      imageAlt: "A futsal player mid-stride controlling the ball",
      left: [
        {
          title: "Six turf pitches",
          text: "Four fields in the Main zone and two in the South Zone, open daily from 8:00 AM to 11:00 PM.",
        },
        {
          title: "90-minute matches",
          text: "Ten daily 1.5-hour slots give your squad time to warm up and rotate teams.",
        },
        {
          title: "Match gear ready",
          text: "Add a match ball or bibs for two teams directly in your online booking.",
        },
      ],
      right: [
        {
          title: "Fixed slot rate",
          text: "One transparent BDT rate across every 90-minute slot from morning to night.",
        },
        {
          title: "Easy reschedule",
          text: "Move your booking once online up to 24 hours before kick-off.",
        },
        {
          title: "Bashundhara Block-N",
          text: "Set inside ABG Sports City alongside our football pitches, courts and pool.",
        },
      ],
    },
    stats: [
      { label: "Main zone fields", value: 4 },
      { label: "South Zone fields", value: 2 },
      { label: "Slots a day", value: 10 },
      { label: "Days ahead to book", value: 14 },
    ],
    community: {
      eyebrow: "Futsal community",
      title: "Meet the futsal pitch regulars",
      text: "Office squads, weekly 5-a-side groups and late-evening matches. Pick your slot and join them on the turf.",
      cards: buildCommunityCards(
        [
          "/media/futsal.webp",
          "/media/turf-lines.jpg",
          "/media/pitch-aerial.jpg",
          "/media/venue-night.webp",
          "/media/venue-aerial.jpg",
          "/media/football.webp",
        ],
        "/media/futsal-player.png",
      ),
    },
    gallery: {
      title: "On the turf at ABG",
      text: galleryDragHint,
      photos: buildGalleryItems(
        [
          {
            src: "/media/futsal.webp",
            alt: "A futsal match on artificial turf",
            position: "center",
          },
          {
            src: "/media/turf-lines.jpg",
            alt: "Painted white boundary line on green turf",
            position: "center",
          },
          {
            src: "/media/pitch-aerial.jpg",
            alt: "A ball and boot on artificial grass under bright skies",
            position: "center",
          },
          {
            src: "/media/venue-night.webp",
            alt: "Floodlit fields at the venue at night",
            position: "center",
          },
          {
            src: "/media/venue-aerial.jpg",
            alt: "Aerial view of ABG Sports City grounds",
            position: "center",
          },
          {
            src: "/media/football.webp",
            alt: "Evening pitch action at the venue",
            position: "center",
          },
        ],
        "/media/futsal.webp",
        "Futsal",
      ),
    },
    prices: {
      title: "Ninety-minute field hire",
      intro:
        "Pick a field slot online up to 14 days ahead and add match gear at checkout. All prices in BDT.",
      cards: [
        {
          meta: "90 minute slots",
          priceLabel: "Rate",
          anchorUnit: "/ 90 min slot",
          summary:
            "Reserve one of our six artificial turf fields in the Main zone or South Zone up to 14 days ahead.",
          highlights: [
            "Instant online confirmation",
            "Add match ball or bibs for two teams at checkout",
            "Reschedule once online up to 24 hours before kick-off",
          ],
        },
      ],
      policyNote:
        "All prices are in BDT. Field bookings can be rescheduled online once up to 24 hours before start time.",
    },
    reviews: {
      title: "What squads text us after a match",
      lead: "Played here? Tell us how it went. The desk reads every one.",
      items: sampleReviews("Player", [
        [
          "Turf grip is solid and booking our weekly Thursday slot takes under a minute.",
          "Weekly regular",
        ],
        [
          "Having both Main zone and South Zone fields means we can almost always find an evening slot.",
          "Office team captain",
        ],
        [
          "Adding bibs and a match ball right at checkout saved our squad a lot of hassle.",
          "5-a-side organiser",
        ],
        [
          "Clean pitches, bright lights and zero back-and-forth phone calls.",
          "Evening regular",
        ],
        [
          "Booked the 9:30 PM slot after work. Field was ready right on time.",
          "After-work squad",
        ],
        [
          "Our group of twelve rotated cleanly through the 90-minute slot without feeling rushed.",
          "Friends group",
        ],
        [
          "Fixed rate morning or night makes splitting the pitch fee with the team effortless.",
          "Weekend captain",
        ],
        [
          "Rescheduled online the day before when two players got delayed. Took ten seconds.",
          "Weekly regular",
        ],
      ]),
    },
    videoCta: {
      title: "Pitch is free. Take it.",
      text: "Pick a 90-minute slot and book in a minute.",
    },
  },

  football: {
    heroTitle: "Football at ABG Sports City",
    heroSummary:
      "Two full-size 11-a-side floodlit fields in the South Zone, booked in 2.5-hour slots online.",
    features: {
      eyebrow: "Why play here",
      title: "Built for full squads",
      intro:
        "What you get on an 11-a-side football booking at ABG Sports City.",
      image: "/media/football-player.png",
      imageAlt: "A football player kicking the ball mid-stride",
      left: [
        {
          title: "Full 11-a-side size",
          text: "Two dedicated full-size pitches in the South Zone built for full-team fixtures.",
        },
        {
          title: "Match floodlighting",
          text: "Play comfortably from 3:30 PM onward under full South Zone floodlights.",
        },
        {
          title: "2.5-hour match windows",
          text: "Six daily slots with enough time for warm-ups, two 45-minute halves and breaks.",
        },
      ],
      right: [
        {
          title: "Team gear ready",
          text: "Add a match ball or two-team bibs directly inside your online booking.",
        },
        {
          title: "Academy programme",
          text: "Football academy enquiries are handled directly by our venue team by phone.",
        },
        {
          title: "Online scheduling",
          text: "Check live availability up to 14 days ahead and confirm your slot online.",
        },
      ],
    },
    stats: [
      { label: "11-a-side fields", value: 2 },
      { label: "Slots a day", value: 6 },
      { label: "Minutes per slot", value: 150 },
      { label: "Days ahead to book", value: 14 },
    ],
    community: {
      eyebrow: "Football community",
      title: "Meet the full-pitch squads",
      text: "Weekend clubs, floodlit match nights and full 11-a-side rivalries. Reserve your kick-off and take the field.",
      cards: buildCommunityCards(
        [
          "/media/football.webp",
          "/media/football-academy.jpg",
          "/media/pitch-aerial.jpg",
          "/media/turf-lines.jpg",
          "/media/venue-night.webp",
          "/media/venue-aerial.jpg",
        ],
        "/media/football-player.png",
      ),
    },
    gallery: {
      title: "On the pitch at ABG",
      text: galleryDragHint,
      photos: buildGalleryItems(
        [
          {
            src: "/media/football.webp",
            alt: "Two players chasing the ball in front of the stands",
            position: "center",
          },
          {
            src: "/media/venue-night.webp",
            alt: "Floodlit football fields at the venue at night",
            position: "center",
          },
          {
            src: "/media/pitch-aerial.jpg",
            alt: "Football on artificial turf with goal in background",
            position: "center",
          },
          {
            src: "/media/turf-lines.jpg",
            alt: "Crisp white pitch lines on green turf",
            position: "center",
          },
          {
            src: "/media/football-academy.jpg",
            alt: "Football boot on match ball on grass",
            position: "center",
          },
          {
            src: "/media/venue-aerial.jpg",
            alt: "Aerial daytime view of the sports city grounds",
            position: "center",
          },
        ],
        "/media/football.webp",
        "Football",
      ),
    },
    prices: {
      title: "Daylight and floodlit hire",
      intro:
        "Provisional 2.5-hour 11-a-side field rates in BDT. Book online or call for academy enquiries.",
      cards: [
        {
          meta: "2.5 hour slots",
          priceLabel: "From",
          anchorUnit: "/ 2.5 hour slot",
          summary:
            "Reserve a full-size 11-a-side pitch in the South Zone up to 14 days ahead.",
          highlights: [
            "Full 11-a-side pitch for 2.5 hours",
            "Floodlight rate applies from the 3:30 PM slot",
            "Add match ball or bibs for two teams at checkout",
          ],
        },
      ],
      policyNote:
        "Football prices are provisional and shown in BDT. Bookings can be rescheduled online once up to 24 hours before kick-off.",
    },
    reviews: {
      title: "What captains text us after kick-off",
      lead: "Played a match here? Tell us how it went. The desk reads every one.",
      items: sampleReviews("Captain", [
        [
          "Finding a proper 11-a-side floodlit ground in Dhaka and booking it online is a game changer.",
          "Club captain",
        ],
        [
          "The 2.5-hour slot gave both squads plenty of time to warm up and play a full ninety.",
          "Sunday league organiser",
        ],
        [
          "Evening lighting across the South Zone pitch was bright and even from kick-off to full time.",
          "Corporate team lead",
        ],
        [
          "Smooth online payment and a clear booking reference for the gate on arrival.",
          "Match secretary",
        ],
        [
          "Adding a spare match ball and two sets of bibs at checkout kept kick-off stress-free.",
          "Friendly fixture host",
        ],
        [
          "Morning 8:00 AM slot has great daylight pricing for weekend club friendlies.",
          "Weekend regular",
        ],
        [
          "Two full pitches in the South Zone meant both our senior and reserve squads played side by side.",
          "Club manager",
        ],
        [
          "Moved our kick-off online 24 hours ahead when the opponent asked for a later time.",
          "Team coordinator",
        ],
      ]),
    },
    videoCta: {
      title: "Kick-off is waiting.",
      text: "Pick a 2.5-hour slot and book in a minute.",
    },
  },

  badminton: {
    heroTitle: "Badminton at ABG Sports City",
    heroSummary:
      "Twelve indoor badminton courts booked by the hour, out of the wind and weather. Pick your time and book in a minute.",
    features: {
      eyebrow: "Why play here",
      title: "Built for players",
      intro: "What you get on a badminton session at ABG Sports City.",
      image: "/media/badminton-player.png",
      imageAlt: "A badminton player lunging to strike a shuttlecock",
      left: [
        {
          title: "Zero wind interference",
          text: "Play inside our sheltered indoor hall so every clear, drop and smash flies true.",
        },
        {
          title: "12 courts side by side",
          text: "Plenty of capacity across peak evening hours for singles, doubles or office clubs.",
        },
        {
          title: "Gear add-ons ready",
          text: "Add a pair of rackets or a tube of shuttlecocks directly in your booking.",
        },
      ],
      right: [
        {
          title: "One fixed hourly rate",
          text: "Same transparent BDT rate morning through night with zero peak surcharge.",
        },
        {
          title: "Early to late hours",
          text: "Fifteen hourly starts every day from 8:00 AM right up to 10:00 PM.",
        },
        {
          title: "Quick online move",
          text: "Plans changed? Reschedule once online up to 24 hours before your slot.",
        },
      ],
    },
    stats: [
      { label: "Indoor courts", value: 12 },
      { label: "Slots a day", value: 15 },
      { label: "Minutes per slot", value: 60 },
      { label: "Days ahead to book", value: 14 },
    ],
    community: {
      eyebrow: "Badminton community",
      title: "Meet the indoor hall players",
      text: "Early-bird singles, after-work doubles and weekend clubs across twelve wind-free courts.",
      cards: buildCommunityCards(
        [
          "/media/badminton-court.jpg",
          "/media/indoor-hall.webp",
          "/media/coaching.webp",
          "/media/venue-night.webp",
          "/media/venue-aerial.jpg",
        ],
        "/media/badminton-player.png",
      ),
    },
    gallery: {
      title: "On court at ABG",
      text: galleryDragHint,
      photos: buildGalleryItems(
        [
          {
            src: "/media/badminton-court.jpg",
            alt: "Feather shuttlecock on an indoor badminton court line",
            position: "center",
          },
          {
            src: "/media/indoor-hall.webp",
            alt: "The indoor hall with court markings and seating",
            position: "center",
          },
          {
            src: "/media/indoor-hall.webp",
            alt: "Spectator seating inside the indoor hall",
            position: "left",
          },
          {
            src: "/media/coaching.webp",
            alt: "Racket training session inside the hall",
            position: "center",
          },
          {
            src: "/media/venue-aerial.jpg",
            alt: "ABG Sports City complex from above",
            position: "center",
          },
          {
            src: "/media/venue-night.webp",
            alt: "The venue lit up in the evening",
            position: "center",
          },
        ],
        "/media/badminton-court.jpg",
        "Badminton",
      ),
    },
    prices: {
      title: "Hourly indoor court hire",
      intro:
        "Book an indoor court online by the hour and add rackets or shuttlecocks at checkout. All prices in BDT.",
      cards: [
        {
          meta: "1 hour slots",
          priceLabel: "Rate",
          anchorUnit: "/ 1 hour slot",
          summary:
            "Reserve one of twelve indoor courts out of the wind up to 14 days ahead.",
          highlights: [
            "Instant online confirmation",
            "Add pair of rackets or tube of shuttlecocks at checkout",
            "Reschedule once online up to 24 hours before start",
          ],
        },
      ],
      policyNote:
        "All prices are in BDT. Court bookings can be rescheduled online once up to 24 hours before start time.",
    },
    reviews: {
      title: "What players text us after a rally",
      lead: "Played here? Tell us how it went. The desk reads every one.",
      items: sampleReviews("Player", [
        [
          "12 indoor courts means our office group can book two courts side by side at 8:00 PM.",
          "Office club lead",
        ],
        [
          "Adding a tube of shuttlecocks at checkout saved us a stop on the way.",
          "Evening doubles player",
        ],
        [
          "No wind drift, solid court grip and super straightforward online booking.",
          "Weekly regular",
        ],
        [
          "Booked in under a minute for our Saturday morning singles match.",
          "Weekend player",
        ],
        [
          "Same hourly rate even at 9:00 PM makes regular weeknight games easy to plan.",
          "After-work regular",
        ],
        [
          "Colleagues borrowed a pair of rackets at checkout and got straight on court.",
          "First-time visitor",
        ],
        [
          "Clean hall lighting without glare on high clears and overhead smashes.",
          "Doubles regular",
        ],
        [
          "Moved our Sunday court time online in seconds when plans shifted.",
          "Weekly regular",
        ],
      ]),
    },
    videoCta: {
      title: "Court is free. Take it.",
      text: "Pick a 1-hour indoor slot and book in a minute.",
    },
  },

  basketball: {
    heroTitle: "Basketball at ABG Sports City",
    heroSummary:
      "An indoor basketball court hired whole for 5v5 runs or by the half for 3x3 and shooting sessions. Book online in a minute.",
    features: {
      eyebrow: "Why play here",
      title: "Built for players",
      intro: "What you get on the indoor basketball floor at ABG Sports City.",
      image: "/media/basketball-player.png",
      imageAlt: "A basketball player jumping to take a shot",
      left: [
        {
          title: "Sheltered indoor court",
          text: "Play rain or shine away from street heat inside the indoor arena.",
        },
        {
          title: "Full or half hire",
          text: "Book half the court for 3x3 and shooting drills, or the full floor for 5v5.",
        },
        {
          title: "Scoreboard & ball add-ons",
          text: "Add an indoor match ball or shot clock and scoreboard straight in your booking.",
        },
      ],
      right: [
        {
          title: "Clear off-peak rates",
          text: "Weekday daytime slots before 5:00 PM run at lower off-peak hourly rates.",
        },
        {
          title: "15 hourly starts",
          text: "Book any hour from 8:00 AM through 10:00 PM every day of the week.",
        },
        {
          title: "Live split availability",
          text: "Full-court bookings reserve both halves automatically so runs never clash.",
        },
      ],
    },
    stats: [
      { label: "Indoor court", value: 1 },
      { label: "Half-court options", value: 2 },
      { label: "Slots a day", value: 15 },
      { label: "Days ahead to book", value: 14 },
    ],
    community: {
      eyebrow: "Basketball community",
      title: "Meet the indoor court hoopers",
      text: "3x3 half-court shooters, 5v5 full-court runs and evening scrimmages under indoor lights.",
      cards: buildCommunityCards(
        [
          "/media/basketball.webp",
          "/media/basketball-hoop.jpg",
          "/media/basketball-ball.jpg",
          "/media/indoor-hall.webp",
          "/media/venue-night.webp",
          "/media/venue-aerial.jpg",
        ],
        "/media/basketball-player.png",
      ),
    },
    gallery: {
      title: "On court at ABG",
      text: galleryDragHint,
      photos: buildGalleryItems(
        [
          {
            src: "/media/basketball.webp",
            alt: "A player dribbling on the indoor court",
            position: "center",
          },
          {
            src: "/media/basketball-hoop.jpg",
            alt: "Basketball hoop and court markings",
            position: "center",
          },
          {
            src: "/media/basketball-ball.jpg",
            alt: "Basketball resting on the indoor court floor",
            position: "center",
          },
          {
            src: "/media/indoor-hall.webp",
            alt: "Indoor hall seating beside the courts",
            position: "center",
          },
          {
            src: "/media/venue-aerial.jpg",
            alt: "Aerial view of the sports complex",
            position: "center",
          },
          {
            src: "/media/venue-night.webp",
            alt: "Venue grounds lit up at night",
            position: "center",
          },
        ],
        "/media/basketball.webp",
        "Basketball",
      ),
    },
    prices: {
      title: "Full court or half court",
      intro:
        "Provisional hourly indoor court rates in BDT. Off-peak runs 8:00 AM to 5:00 PM; peak is from 5:00 PM and on Friday/Saturday weekends.",
      cards: [
        {
          meta: "1 hour slots",
          priceLabel: "From",
          anchorUnit: "/ 1 hour slot",
          summary:
            "Reserve the entire indoor floor for 5v5 runs and team scrimmages up to 14 days ahead.",
          highlights: [
            "Both halves reserved together for full-court play",
            "Add indoor match ball or shot clock at checkout",
            "Weekday off-peak rates before 5:00 PM",
          ],
        },
        {
          meta: "1 hour slots",
          priceLabel: "From",
          anchorUnit: "/ 1 hour slot",
          summary:
            "Reserve one hoop and half the court for 3x3 games and shooting sessions.",
          highlights: [
            "One hoop and half the indoor floor",
            "Add indoor match ball or shot clock at checkout",
          ],
        },
      ],
      policyNote:
        "Basketball prices are provisional and shown in BDT. Weekends are Friday and Saturday; holidays are charged as weekends.",
    },
    reviews: {
      title: "What hoopers text us after a run",
      lead: "Played here? Tell us how it went. The desk reads every one.",
      items: sampleReviews("Player", [
        [
          "Being able to book just a half court for 3x3 keeps the cost reasonable for six of us.",
          "3x3 regular",
        ],
        [
          "Added the shot clock and scoreboard for our Saturday 5v5 and it felt like a real league game.",
          "Team captain",
        ],
        [
          "Indoor floor saves our runs whenever it pours in Dhaka.",
          "Evening hooper",
        ],
        [
          "Weekday off-peak before 5:00 PM is unbeatable for getting up solo shots.",
          "Daytime shooter",
        ],
        [
          "Live availability shows both halves clearly so you never clash with another booking.",
          "Weekly organiser",
        ],
        [
          "Added an indoor match ball right in the booking when ours went flat.",
          "Friday night regular",
        ],
        [
          "Booked two back-to-back hours for an office inter-department tournament.",
          "Office squad lead",
        ],
        [
          "Rescheduled our Friday tip-off online a day ahead without calling anyone.",
          "Weekend regular",
        ],
      ]),
    },
    videoCta: {
      title: "Floor is open. Run it.",
      text: "Book full court or half court online in a minute.",
    },
  },

  squash: {
    heroTitle: "Squash at ABG Sports City",
    heroSummary:
      "Three indoor squash courts booked by the hour, with optional rackets and balls at checkout. Pick your time and book in a minute.",
    features: {
      eyebrow: "Why play here",
      title: "Built for players",
      intro: "What you get on a squash session at ABG Sports City.",
      image: "/media/squash-player.png",
      imageAlt: "A squash player swinging a forehand toward a squash ball",
      left: [
        {
          title: "Three enclosed courts",
          text: "Dedicated indoor courts built for fast singles matches and solo ghosting drills.",
        },
        {
          title: "Rackets & balls ready",
          text: "Add a pair of rackets or squash balls directly inside your online booking.",
        },
        {
          title: "Flat hourly pricing",
          text: "One transparent BDT rate morning through night with zero peak surcharge.",
        },
      ],
      right: [
        {
          title: "15 daily start times",
          text: "Fit a sharp 60-minute match before work, at lunch or late in the evening.",
        },
        {
          title: "Book in a minute",
          text: "Pick a court up to 14 days ahead, pay online and show your reference.",
        },
        {
          title: "Easy rescheduling",
          text: "Move your booking once online up to 24 hours before your start time.",
        },
      ],
    },
    stats: [
      { label: "Indoor courts", value: 3 },
      { label: "Slots a day", value: 15 },
      { label: "Minutes per slot", value: 60 },
      { label: "Days ahead to book", value: 14 },
    ],
    community: {
      eyebrow: "Squash community",
      title: "Meet the squash court regulars",
      text: "Lunchtime sprints, after-work box matches and high-tempo rallies across three enclosed courts.",
      cards: buildCommunityCards(
        [
          "/media/squash.webp",
          "/media/indoor-hall.webp",
          "/media/coaching.webp",
          "/media/venue-night.webp",
          "/media/venue-aerial.jpg",
        ],
        "/media/squash-player.png",
      ),
    },
    gallery: {
      title: "On court at ABG",
      text: galleryDragHint,
      photos: buildGalleryItems(
        [
          {
            src: "/media/squash.webp",
            alt: "A squash player waiting for the return",
            position: "center",
          },
          {
            src: "/media/indoor-hall.webp",
            alt: "Inside the indoor sports complex",
            position: "center",
          },
          {
            src: "/media/squash.webp",
            alt: "Close view of a squash rally",
            position: "left top",
          },
          {
            src: "/media/coaching.webp",
            alt: "Racket drills on an indoor court",
            position: "center",
          },
          {
            src: "/media/venue-aerial.jpg",
            alt: "Aerial view of ABG Sports City",
            position: "center",
          },
          {
            src: "/media/venue-night.webp",
            alt: "ABG Sports City lit at night",
            position: "center",
          },
        ],
        "/media/squash.webp",
        "Squash",
      ),
    },
    prices: {
      title: "Hourly court hire",
      intro:
        "Book an indoor squash court online by the hour and add rackets or balls at checkout. All prices in BDT.",
      cards: [
        {
          meta: "1 hour slots",
          priceLabel: "Rate",
          anchorUnit: "/ 1 hour slot",
          summary:
            "Reserve one of three indoor squash courts up to 14 days ahead and add gear at checkout.",
          highlights: [
            "Instant online confirmation",
            "Add pair of rackets or pair of squash balls at checkout",
            "Reschedule once online up to 24 hours before start",
          ],
        },
      ],
      policyNote:
        "All prices are in BDT. Court bookings can be rescheduled online once up to 24 hours before start time.",
    },
    reviews: {
      title: "What players text us after a match",
      lead: "Played here? Tell us how it went. The desk reads every one.",
      items: sampleReviews("Player", [
        [
          "Best 60-minute workout in Bashundhara. Easy to book before heading home.",
          "After-work regular",
        ],
        [
          "Adding a pair of rackets at checkout meant my colleague could try squash without buying gear.",
          "First-time host",
        ],
        [
          "Bright court lighting, true wall bounce and smooth online confirmation.",
          "Weekly regular",
        ],
        [
          "Love having consistent pricing from 8:00 AM right through 10:00 PM.",
          "Morning player",
        ],
        [
          "Three courts side by side worked great when four of us rotated best-of-five games.",
          "Weekend quartet",
        ],
        [
          "Fresh squash balls added right inside checkout saved us hunting for a sports shop.",
          "Lunchtime player",
        ],
        [
          "Clean court floors and zero wait at reception with the booking reference.",
          "Weekly regular",
        ],
        [
          "Rescheduled my Thursday game online the night before in ten seconds.",
          "Evening regular",
        ],
      ]),
    },
    videoCta: {
      title: "Court is free. Step in.",
      text: "Pick a 1-hour slot and book in a minute.",
    },
  },

  swimming: {
    heroTitle: "Swimming & wellness at ABG Sports City",
    heroSummary:
      "A lane swimming pool with three jacuzzis, sauna, steam room and an academy. Book a 1-hour pool slot online or call for memberships.",
    features: {
      eyebrow: "Why swim here",
      title: "Pool & recovery",
      intro:
        "What awaits in the aquatics and wellness wing at ABG Sports City.",
      image: "/media/swimming-player.png",
      imageAlt: "A swimmer in freestyle stroke with water splashes",
      left: [
        {
          title: "Marked lap lanes",
          text: "Indoor pool with clear lane markings for steady lap swimming and drills.",
        },
        {
          title: "Sauna, steam & 3 jacuzzis",
          text: "Recover after training with dedicated sauna, steam room and three jacuzzis.",
        },
        {
          title: "Kids & adult academy",
          text: "Eight one-hour sessions a month in group, 2-to-4 or 1-to-1 formats.",
        },
      ],
      right: [
        {
          title: "Family-friendly passes",
          text: "Individual 1-hour passes for kids and adults plus a 4-person family pass.",
        },
        {
          title: "Locker facilities",
          text: "On-site lockers available per visit so your kit stays secure while you swim.",
        },
        {
          title: "Direct desk support",
          text: "Call our reception team to confirm timetable slots and join a session.",
        },
      ],
    },
    stats: [
      { label: "Swimming pool", value: 1 },
      { label: "Jacuzzis", value: 3 },
      { label: "Sauna room", value: 1 },
      { label: "Steam room", value: 1 },
    ],
    community: {
      eyebrow: "Aquatics community",
      title: "Meet the pool and wellness regulars",
      text: "Morning lap swimmers, family weekend visits, academy learners and post-training recovery sessions.",
      cards: buildCommunityCards(
        [
          "/media/pool.webp",
          "/media/swimmer.webp",
          "/media/swimming-academy.webp",
          "/media/swimming-lanes.jpg",
          "/media/venue-night.webp",
          "/media/venue-aerial.jpg",
        ],
        "/media/swimming-player.png",
      ),
    },
    gallery: {
      title: "In the pool at ABG",
      text: galleryDragHint,
      photos: buildGalleryItems(
        [
          {
            src: "/media/swimming-academy.webp",
            alt: "Indoor lap pool inside the glass aquatics hall",
            position: "center",
          },
          {
            src: "/media/pool.webp",
            alt: "The indoor swimming pool with marked lanes",
            position: "center",
          },
          {
            src: "/media/swimmer.webp",
            alt: "A swimmer training in the pool",
            position: "center",
          },
          {
            src: "/media/swimming-lanes.jpg",
            alt: "Clear blue swimming pool lane lines",
            position: "center",
          },
          {
            src: "/media/venue-aerial.jpg",
            alt: "ABG Sports City complex from above",
            position: "center",
          },
          {
            src: "/media/venue-night.webp",
            alt: "The sports city lit at night",
            position: "center",
          },
        ],
        "/media/pool.webp",
        "Swimming",
      ),
    },
    prices: {
      title: "Walk-in, membership, academy",
      intro:
        "Book 1-hour pool passes online with optional locker add-on, or call our desk for memberships and academy spots. All prices in BDT.",
      cards: [
        {
          meta: "1 hour session",
          title: "Walk-in swimming",
          priceLabel: "From",
          anchorUnit: "/ 1 hour",
          summary:
            "Single-visit pool access for kids and adults, plus a family pass for 2 parents and 2 kids.",
          highlights: [
            "Kids, adult and family walk-in passes",
            "On-site lockers available per visit",
            "Silicone cap and goggles required",
          ],
        },
        {
          meta: "Pool & recovery",
          title: "Wellness membership",
          priceLabel: "From",
          anchorUnit: "/ month",
          summary:
            "Full access to the swimming pool, three jacuzzis, sauna and steam room.",
          highlights: [
            "Pool, sauna, steam room and 3 jacuzzis",
            "Monthly, half-yearly and yearly passes",
          ],
        },
        {
          meta: "8 sessions / month",
          title: "Swimming academy",
          priceLabel: "From",
          anchorUnit: "/ month",
          summary:
            "Two structured one-hour classes a week for kids (up to 12) and adults.",
          highlights: [
            "Group, 2-to-4 or 1-to-1 coaching",
            "Dedicated weekday and weekend timetable",
          ],
        },
      ],
      policyNote:
        "All prices are in BDT. Walk-in swims, memberships and academy spots are arranged by phone. Fees are non-refundable and non-transferable.",
    },
    reviews: {
      title: "What swimmers text us after a session",
      lead: "Visited the pool? Tell us how it went. The desk reads every one.",
      items: sampleReviews("Swimmer", [
        [
          "Spotless changing rooms and clear lap lanes even during busy morning hours.",
          "Morning lap swimmer",
        ],
        [
          "Combining a swim with the sauna and steam room makes recovery effortless.",
          "Wellness member",
        ],
        [
          "My kids love the weekend academy classes and the timetable fits around school.",
          "Academy parent",
        ],
        [
          "The family walk-in pass is our favourite Saturday morning routine.",
          "Family visitor",
        ],
        [
          "Three jacuzzis mean you never have to wait after finishing your laps.",
          "Monthly member",
        ],
        [
          "Called the desk before coming over and got clear guidance on cap and swimwear rules.",
          "First-time visitor",
        ],
        [
          "Small-group 2-to-4 coaching helped me fix my freestyle breathing in three weeks.",
          "Adult academy learner",
        ],
        [
          "Lockers right on site make dropping in before work completely stress-free.",
          "Weekday swimmer",
        ],
      ]),
    },
    videoCta: {
      title: "Lanes are ready. Dive in.",
      text: "Book a 1-hour pool slot online, or call our desk for memberships and academy spots.",
    },
  },

  cricket: {
    heroTitle: "Cricket at ABG Sports City",
    heroSummary:
      "7 indoor nets, 10 outdoor nets, 3 concrete nets booked by the hour, plus the Anvir Cricket Stadium. Optional bowling machine for indoor nets.",
    features: {
      eyebrow: "Why visit here",
      title: "Built for players",
      intro: "What to know before calling about cricket at ABG Sports City.",
      image: "/media/cricket-player.png",
      imageAlt: "A cricket batsman playing a cover drive",
      left: [
        {
          title: "Direct venue coordination",
          text: "Speak directly with the ABG Sports City desk to check current times and arrangements.",
        },
        {
          title: "Block-N Bashundhara",
          text: "Set within the main ABG Sports City complex in Bashundhara Residential Area.",
        },
        {
          title: "Daily venue hours",
          text: "Our venue desk is open from 8:00 AM to 11:00 PM every day of the week.",
        },
      ],
      right: [
        {
          title: "Cricket academy",
          text: "Enquire by phone for coaching and academy details shared directly by the venue.",
        },
        {
          title: "Group & squad visits",
          text: "Call ahead so our team can confirm the right arrangement for your group.",
        },
        {
          title: "Multi-sport complex",
          text: "Combine your visit with futsal, padel, swimming or recovery facilities on site.",
        },
      ],
    },
    stats: [
      { label: "Indoor nets", value: 7 },
      { label: "Outdoor nets", value: 10 },
      { label: "Concrete nets", value: 3 },
      { label: "Cricket stadium", value: 1 },
    ],
    community: {
      eyebrow: "Cricket at ABG",
      title: "Part of the sports city",
      text: "Alongside our fields and indoor arenas in Bashundhara Block-N. Call our reception desk for current cricket details.",
      cards: buildCommunityCards(
        [
          "/media/cricket-field.jpg",
          "/media/cricket-academy.jpg",
          "/media/turf-lines.jpg",
          "/media/venue-aerial.jpg",
          "/media/venue-night.webp",
        ],
        "/media/cricket-player.png",
      ),
    },
    gallery: {
      title: "At the grounds",
      text: galleryDragHint,
      photos: buildGalleryItems(
        [
          {
            src: "/media/cricket-field.jpg",
            alt: "Wooden cricket stumps set on the pitch",
            position: "center",
          },
          {
            src: "/media/cricket-academy.jpg",
            alt: "A cricket batsman striking the ball",
            position: "center",
          },
          {
            src: "/media/venue-aerial.jpg",
            alt: "Aerial daytime view of the cricket oval at ABG Sports City",
            position: "center",
          },
          {
            src: "/media/turf-lines.jpg",
            alt: "Freshly marked grass pitch lines",
            position: "center",
          },
          {
            src: "/media/venue-night.webp",
            alt: "The venue grounds lit at night",
            position: "center",
          },
          {
            src: "/media/venue-aerial.jpg",
            alt: "Stands and pavilion view at ABG Sports City",
            position: "top",
          },
        ],
        "/media/cricket-field.jpg",
        "Cricket",
      ),
    },
    reviews: {
      title: "What visitors text us after calling",
      lead: "Visited ABG Sports City? Tell us how it went. The desk reads every one.",
      items: sampleReviews("Visitor", [
        [
          "Easy to reach in Bashundhara Block-N with friendly staff at the reception desk.",
          "Group organiser",
        ],
        [
          "Called ahead and got clear guidance on everything our squad needed to know.",
          "Club coordinator",
        ],
        [
          "Great having cricket alongside football and indoor racket sports in one complex.",
          "Weekend visitor",
        ],
        [
          "Clean grounds and quick answers on the venue information line.",
          "Academy parent",
        ],
        [
          "Being open 8:00 AM to 11:00 PM made it simple to reach the team after office hours.",
          "Evening caller",
        ],
        [
          "Staff explained cricket academy enquiry steps clearly over the phone.",
          "Parent enquiry",
        ],
        [
          "Visited the venue first to see the grounds in person and reception showed us right around.",
          "First-time visitor",
        ],
        [
          "Straightforward communication with no guesswork before heading to Block-N.",
          "Regular visitor",
        ],
      ]),
    },
    prices: {
      title: "Nets & Anvir Cricket Stadium",
      intro:
        "Book indoor, outdoor or concrete nets by the hour, or book the Anvir Cricket Stadium by the session for 1 to 6 days. All prices in BDT.",
      cards: [
        {
          meta: "1 hour slot",
          title: "Cricket nets",
          priceLabel: "From",
          anchorUnit: "/ 1 hour",
          summary:
            "Choose from 7 indoor nets (3,500 BDT), 10 outdoor nets (3,000 BDT) or 3 concrete nets (2,000 BDT). Optional bowling machine on indoor nets.",
          highlights: [
            "7 indoor nets, 10 outdoor nets, 3 concrete nets",
            "Optional bowling machine (BDT 4,500/hr) for indoor nets",
            "15 hourly slots daily from 8:00 AM to 10:00 PM",
          ],
        },
        {
          meta: "Three sessions a day",
          title: "Anvir Cricket Stadium",
          priceLabel: "Per session",
          anchorUnit: "/ session",
          summary:
            "Morning, night or day-night sessions for matches, tournaments or squad practice, for up to 6 days in a row.",
          highlights: [
            "50% advance under 4 days; 2 days up front for 4 to 6 days",
            "Cancel or move a day up to 48 hours before it",
          ],
        },
      ],
      policyNote:
        "All prices are in BDT. Bookings can be rescheduled online once up to 24 hours before start time.",
    },
    videoCta: {
      title: "Step up to the crease.",
      text: "Book an indoor, outdoor or concrete net by the hour, or book the Anvir Cricket Stadium.",
    },
  },

  boxing: {
    heroTitle: "Boxing at ABG Sports City",
    heroSummary:
      "Boxing takes place at ABG Sports City in Bashundhara. Call our desk for details and session arrangements.",
    features: {
      eyebrow: "Why train here",
      title: "Built for training",
      intro: "What to know before calling about boxing at ABG Sports City.",
      image: "/media/boxing-player.png",
      imageAlt: "A boxer throwing a left jab in training stance",
      left: [
        {
          title: "Direct phone enquiry",
          text: "Call the ABG Sports City desk to check current times and session details.",
        },
        {
          title: "Bashundhara Block-N",
          text: "Inside the main ABG Sports City complex alongside our indoor halls.",
        },
        {
          title: "Open 7 days a week",
          text: "The venue is open daily from 8:00 AM to 11:00 PM.",
        },
      ],
      right: [
        {
          title: "All skill levels welcome",
          text: "Ask our team about beginner introductions or regular conditioning sessions.",
        },
        {
          title: "Pair with recovery",
          text: "Pool, sauna, steam room and jacuzzi facilities are available on site.",
        },
        {
          title: "No guesswork",
          text: "Confirm everything directly with our front desk before heading over.",
        },
      ],
    },
    community: {
      eyebrow: "Boxing at ABG",
      title: "Part of the sports city",
      text: "Inside our multi-sport complex in Bashundhara Block-N. Call our desk for current boxing session details.",
      cards: buildCommunityCards(
        [
          "/media/boxing-hero.jpg",
          "/media/boxing-action.jpg",
          "/media/boxing-training.jpg",
          "/media/indoor-hall.webp",
          "/media/venue-night.webp",
          "/media/venue-aerial.jpg",
        ],
        "/media/boxing-player.png",
      ),
    },
    gallery: {
      title: "In the gym at ABG",
      text: galleryDragHint,
      photos: buildGalleryItems(
        [
          {
            src: "/media/boxing-hero.jpg",
            alt: "Leather boxing gloves on the canvas",
            position: "center",
          },
          {
            src: "/media/boxing-action.jpg",
            alt: "Boxer in the ring under arena lighting",
            position: "center",
          },
          {
            src: "/media/boxing-training.jpg",
            alt: "Boxing match inside an indoor arena",
            position: "center",
          },
          {
            src: "/media/indoor-hall.webp",
            alt: "Indoor hall inside ABG Sports City",
            position: "center",
          },
          {
            src: "/media/venue-aerial.jpg",
            alt: "Aerial view of ABG Sports City",
            position: "center",
          },
          {
            src: "/media/venue-night.webp",
            alt: "ABG Sports City grounds at night",
            position: "center",
          },
        ],
        "/media/boxing-hero.jpg",
        "Boxing",
      ),
    },
    reviews: {
      title: "What members text us after training",
      lead: "Trained at ABG Sports City? Tell us how it went. The desk reads every one.",
      items: sampleReviews("Member", [
        [
          "Called the venue desk and got quick, clear answers on session timings.",
          "Evening visitor",
        ],
        [
          "Great having boxing inside the same complex as the pool and recovery rooms.",
          "Wellness member",
        ],
        [
          "Friendly reception staff and straightforward information before my first visit.",
          "First-time caller",
        ],
        [
          "Convenient location in Bashundhara Block-N with daily hours from 8:00 AM to 11:00 PM.",
          "Local resident",
        ],
        [
          "Stopped by the desk to ask about beginner sessions and got everything sorted right away.",
          "New member",
        ],
        [
          "Easy to pair a conditioning session with a quick steam and jacuzzi afterwards.",
          "Weekend regular",
        ],
        [
          "Clean indoor complex and helpful staff whenever you ring the info line.",
          "Regular visitor",
        ],
        [
          "Clear guidance on what to bring before heading over to Block-N.",
          "Morning visitor",
        ],
      ]),
    },
    videoCta: {
      title: "Come and see us.",
      text: "Call our reception desk for boxing details and availability.",
    },
  },
};
