/**
 * Optional gear, in whole BDT per booking, from docs/BUSINESS_RULES.md. Padel
 * rackets are rented by number, so they are a rate of their own.
 */
import type { BookableSportId } from "@/data/units";

export type AddOn = { id: string; name: string; price: number };

export const addOns: Record<BookableSportId, AddOn[]> = {
  futsal: [
    { id: "futsal-ball", name: "Match ball", price: 300 },
    { id: "futsal-bibs", name: "Bibs for two teams", price: 200 },
  ],
  football: [
    { id: "football-ball", name: "Match ball", price: 300 },
    { id: "football-bibs", name: "Bibs for two teams", price: 400 },
  ],
  padel: [{ id: "padel-balls", name: "Can of 3 balls", price: 450 }],
  badminton: [
    { id: "badminton-rackets", name: "Pair of rackets", price: 200 },
    { id: "badminton-shuttles", name: "Tube of shuttlecocks", price: 600 },
  ],
  basketball: [
    { id: "basketball-ball", name: "Indoor match ball", price: 250 },
    { id: "basketball-clock", name: "Shot clock and scoreboard", price: 400 },
  ],
  squash: [
    { id: "squash-rackets", name: "Pair of rackets", price: 300 },
    { id: "squash-balls", name: "Pair of squash balls", price: 250 },
  ],
};
