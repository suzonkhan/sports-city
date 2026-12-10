import type { BookingStore } from "@/data/booking-store";
import type { StaffRole } from "@/data/staff";
import { findUnit } from "@/features/booking/service";
import { formatDay, formatTime, venueClock } from "@/features/booking/rules";
import { describeBooking } from "@/features/staff/service";
import { formatBdt } from "@/lib/format";

export type AdminNotification = {
  id: string;
  kind: "hold" | "walk-in" | "online" | "cancel" | "block" | "closure";
  title: string;
  detail: string;
  when: string;
  href: string;
};

/** Builds live operational notifications from the in-memory booking store. */
export function buildAdminNotifications(
  store: BookingStore,
  role: StaffRole,
  now: Date,
): AdminNotification[] {
  const items: AdminNotification[] = [];
  const today = venueClock(now).date;
  const isAdmin = role === "admin";

  // 1. Live customer payment holds (urgent, time-sensitive)
  for (const hold of [...store.holds.values()]
    .filter((h) => h.expiresAt > now.getTime())
    .reverse()
    .slice(0, 2)) {
    const unit = findUnit(hold.unitId);
    if (!unit) continue;
    const minsLeft = Math.max(
      1,
      Math.ceil((hold.expiresAt - now.getTime()) / 60_000),
    );
    items.push({
      id: `hold-${hold.id}`,
      kind: "hold",
      title: "Customer paying online",
      detail: `${unit.name} · ${formatTime(hold.start)} (${minsLeft} min left)`,
      when: hold.date === today ? "Today" : formatDay(hold.date),
      href: `/admin/schedule?sport=${unit.sport}&date=${hold.date}`,
    });
  }

  // 2. Recent bookings & cancellations
  for (const booking of [...store.bookings.values()].reverse().slice(0, 5)) {
    const view = describeBooking(store, booking);
    if (view.cancelled) {
      items.push({
        id: `cancel-${view.reference}`,
        kind: "cancel",
        title: `Cancelled · ${view.reference}`,
        detail: `${view.sport}, ${view.unit} · Refund ${formatBdt(view.cancelled.refund)}`,
        when: view.date === today ? "Today" : formatDay(view.date),
        href: isAdmin ? "/admin/reports" : "/admin/lookup",
      });
    } else if (view.takenBy) {
      items.push({
        id: `walkin-${view.reference}`,
        kind: "walk-in",
        title: `Walk-in · ${view.name}`,
        detail: `${view.sport}, ${view.unit} · ${formatBdt(view.total)}`,
        when: `${view.date === today ? "Today" : formatDay(view.date)}, ${formatTime(view.start)}`,
        href: `/admin/schedule?sport=${view.sportId}&date=${view.date}`,
      });
    } else {
      items.push({
        id: `online-${view.reference}`,
        kind: "online",
        title: `Online booking · ${view.name}`,
        detail: `${view.sport}, ${view.unit} · ${formatBdt(view.total)}`,
        when: `${view.date === today ? "Today" : formatDay(view.date)}, ${formatTime(view.start)}`,
        href: `/admin/schedule?sport=${view.sportId}&date=${view.date}`,
      });
    }
  }

  // 3. Closed courts
  for (const unitId of store.venue.closedUnits) {
    const unit = findUnit(unitId);
    if (!unit) continue;
    items.push({
      id: `closure-${unit.id}`,
      kind: "closure",
      title: `Court closed · ${unit.name}`,
      detail: "Off sale until reopened",
      when: "Active",
      href: isAdmin ? "/admin/closures" : `/admin/schedule?sport=${unit.sport}`,
    });
  }

  // 4. Upcoming blocks
  for (const block of store.venue.blocks
    .filter((b) => b.date >= today)
    .slice(0, 4)) {
    items.push({
      id: `block-${block.id}`,
      kind: "block",
      title: `Blocked · ${block.label}`,
      detail: block.reason,
      when: `${block.date === today ? "Today" : formatDay(block.date)}, ${formatTime(block.from)}`,
      href: isAdmin ? "/admin/closures" : "/admin/schedule",
    });
  }

  return items.slice(0, 10);
}
