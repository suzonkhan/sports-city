/** Anvir Cricket Stadium: three fixed sessions a day, one price. */
export const STADIUM_NAME = "Anvir Cricket Stadium";

export type StadiumSlotId = "morning" | "night" | "day-night";

export const stadiumSlots: readonly {
  id: StadiumSlotId;
  name: string;
  /** Minutes after midnight in Dhaka. */
  start: number;
  end: number;
}[] = [
  { id: "morning", name: "Morning", start: 9 * 60, end: 17 * 60 },
  { id: "night", name: "Night", start: 17 * 60, end: 23 * 60 + 30 },
  { id: "day-night", name: "Day-night", start: 21 * 60, end: 23 * 60 + 30 },
];

export const findStadiumSlot = (id: string) =>
  stadiumSlots.find((slot) => slot.id === id);

/** One day of play. A booking is a list of these. */
export type Match = { date: string; slotId: StadiumSlotId };

/** Whole BDT at an epoch millisecond. */
export type Payment = { at: number; amount: number };

/** A stadium booking, held in the sample store until a database exists. */
export type StadiumBooking = {
  reference: string;
  customer: { name: string; phone: string };
  createdAt: number;
  matches: Match[];
  pricePerMatch: number;
  kind: "half" | "rolling";
  /** Hours before a match that its money is due. Admin can change it. */
  thresholdHours: number;
  payments: Payment[];
  refunds: Payment[];
  /** Epoch ms of the last reminder, by instalment index. */
  reminders: Record<number, number>;
  cancelledAt?: number;
};

/** An email the system would send. Nothing is delivered in the prototype. */
export type StadiumMail = {
  id: string;
  at: number;
  reference: string;
  /** Null when the customer has no email on file. */
  to: string | null;
  kind: "confirmation" | "reminder";
  subject: string;
  body: string;
};
