import type { BookingStore } from "@/data/booking-store";
import type { Match } from "@/data/stadium";
import { slotsClash } from "@/features/stadium/policy";

export const activeStadium = (store: BookingStore) =>
  [...store.stadium.bookings.values()].filter((b) => !b.cancelledAt);

/** Whether a session on a day is already booked, ignoring one booking's day. */
export function matchTaken(
  store: BookingStore,
  match: Match,
  ignore?: { reference: string; index: number },
) {
  return activeStadium(store).some((booking) =>
    booking.matches.some(
      (other, index) =>
        !(
          ignore &&
          booking.reference === ignore.reference &&
          index === ignore.index
        ) && slotsClash(match, other),
    ),
  );
}
