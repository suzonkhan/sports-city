/**
 * Sample booking data held in server memory. It resets on restart. A database
 * replaces this file; it then also needs a constraint against double booking.
 */
import { seedBallBoys, type BallBoy } from "@/data/ball-boys";
import { defaultRates, type Rates } from "@/data/rates";
import type { StadiumBooking, StadiumMail } from "@/data/stadium";
import { seedStaff, type StaffAccount } from "@/data/staff";
import type { BookableSportId } from "@/data/units";

/** What a price is worked out from. */
export type Pricing = { rates: Rates; holidays: string[] };

/** Time an admin removes from sale. */
export type Block = {
  id: string;
  /** Floor space taken, as in a unit's resources. */
  resources: string[];
  /** What the admin chose, for showing in lists. */
  label: string;
  date: string;
  /** Minutes after midnight in Dhaka. */
  from: number;
  to: number;
  reason: string;
  /** Staff id who added the block. */
  by?: string;
  /** Epoch ms when the block was created. */
  at?: number;
};

export type Venue = Pricing & {
  /** Units taken out of use until reopened. */
  closedUnits: Set<string>;
  blocks: Block[];
};

export type Cancellation = {
  at: number;
  /** Staff id. */
  by: string;
  reason: string;
  /** Whole BDT recorded as given back. */
  refund: number;
};

export type Customer = { name: string; phone: string };

export type MemberSkillLevel = "Recreational" | "Club" | "Competitive";
export type MemberHandedness = "Right-handed" | "Left-handed";
export type MemberTier = "Elite" | "Standard";

export type MemberProfile = {
  phone: string;
  name: string;
  email?: string;
  preferredSport?: BookableSportId;
  skillLevel?: MemberSkillLevel;
  handedness?: MemberHandedness;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  memberTier: MemberTier;
  memberSince: string;
  memberId: string;
  /** True once the member saves custom profile details on /bookings. */
  customized?: boolean;
  preferences: {
    smsReminders: boolean;
    emailReceipts: boolean;
    courtSideNotes?: string;
  };
};

export type SlotRef = {
  unitId: string;
  date: string;
  /** Minutes after midnight in Dhaka. */
  start: number;
};

/** Pool passes bought for one swimming slot. */
export type Swimmers = { kids: number; adults: number; families: number };

export type Extras = {
  rackets: number;
  /** Swimming only. A booking made before passes existed counts as 1 adult. */
  swimmers?: Swimmers;
  /** Ids from the add-on list of the sport. */
  addOns: string[];
  promo?: string;
};

export type Hold = SlotRef &
  Extras & {
    id: string;
    visitorId: string;
    expiresAt: number;
    /** Reference of the booking this hold would move. */
    rescheduleOf?: string;
    /** Holds made together, for several days in one checkout. */
    groupId?: string;
  };

export type Booking = SlotRef &
  Extras & {
    reference: string;
    holdId: string;
    visitorId: string;
    /** What has been paid. A move to a cheaper time does not lower it. */
    total: number;
    customer: Customer;
    /** Bookings paid together in one checkout share this. */
    groupId?: string;
    /** Customers may move a booking once. */
    rescheduled?: boolean;
    /** Staff member who took cash for it. Absent for online bookings. */
    takenBy?: string;
    /** Prices when it was paid, so a receipt does not change later. */
    pricing: Pricing;
    cancelled?: Cancellation;
  };

export type SignInCode = Customer & {
  code: string;
  expiresAt: number;
  triesLeft: number;
};

export type BookingStore = {
  holds: Map<string, Hold>;
  bookings: Map<string, Booking>;
  codes: Map<string, SignInCode>;
  /** Signed-in visitors. */
  customers: Map<string, Customer>;
  /** Saved member profiles keyed by mobile number. */
  profiles: Map<string, MemberProfile>;
  staffSessions: Map<string, { staffId: string; expiresAt: number }>;
  /** Wrong staff passcodes, counted to slow guessing. */
  staffLock: { failures: number; since: number };
  venue: Venue;
  stadium: { bookings: Map<string, StadiumBooking>; outbox: StadiumMail[] };
  staff: StaffAccount[];
  ballBoys: BallBoy[];
  /** Ball boy id by slot key, for slots an admin has staffed. */
  ballBoyAssignments: Map<string, string>;
  /** Invented occupancy so the prototype does not look empty. */
  sampleTaken: (resource: string, date: string, start: number) => boolean;
};

/** About one slot in four, the same on every request. */
function sampleTaken(resource: string, date: string, start: number) {
  let hash = 0;
  for (const letter of `${resource}|${date}|${start}`) {
    hash = (hash * 31 + letter.charCodeAt(0)) >>> 0;
  }
  return hash % 4 === 0;
}

export function createStore(
  taken: BookingStore["sampleTaken"] = sampleTaken,
): BookingStore {
  return {
    holds: new Map(),
    bookings: new Map(),
    codes: new Map(),
    customers: new Map(),
    profiles: new Map(),
    staffSessions: new Map(),
    staffLock: { failures: 0, since: 0 },
    venue: {
      rates: structuredClone(defaultRates),
      holidays: [],
      closedUnits: new Set(),
      blocks: [],
    },
    stadium: { bookings: new Map(), outbox: [] },
    staff: structuredClone(seedStaff),
    ballBoys: structuredClone(seedBallBoys),
    ballBoyAssignments: new Map(),
    sampleTaken: taken,
  };
}

// Pages and actions are bundled apart, so they share the store through global.
const shared = globalThis as typeof globalThis & { abgStore?: BookingStore };

const store = (shared.abgStore ??= createStore());
// Backfill fields added while a dev server is already running.
if (!store.ballBoys?.length) {
  store.ballBoys = structuredClone(seedBallBoys);
}
store.ballBoyAssignments ??= new Map();
store.venue.rates = {
  ...structuredClone(defaultRates),
  ...store.venue.rates,
};
store.profiles ??= new Map();
store.stadium ??= { bookings: new Map(), outbox: [] };

export const bookingStore = store;
