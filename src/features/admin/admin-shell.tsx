import { bookingStore } from "@/data/booking-store";
import { venueClock } from "@/features/booking/rules";
import { buildAdminNotifications } from "@/features/admin/notifications";
import { AdminNotificationsProvider } from "@/features/admin/notifications-bell";
import { AdminSidebar } from "@/features/admin/sidebar";
import { ensureDemoSchedule } from "@/features/staff/demo-seed";
import { currentStaff } from "@/features/staff/session";

/**
 * Wraps /admin pages in the sidebar + canvas shell once signed in.
 * Renders only the canvas on /admin/sign-in.
 */
export async function AdminShell({ children }: { children: React.ReactNode }) {
  const staff = await currentStaff();
  if (!staff) {
    return (
      <div className="admin-shell flex min-h-dvh flex-col">{children}</div>
    );
  }

  const now = new Date();
  ensureDemoSchedule(bookingStore, now);
  const today = venueClock(now).date;
  const activeBlocks = bookingStore.venue.blocks.filter(
    (block) => block.date >= today,
  ).length;
  const closuresCount = activeBlocks + bookingStore.venue.closedUnits.size;
  const notifications = buildAdminNotifications(bookingStore, staff.role, now);

  return (
    <div className="admin-shell flex min-h-dvh flex-col lg:flex-row">
      <AdminSidebar
        staffName={staff.name}
        role={staff.role}
        closuresCount={closuresCount}
      />
      <main className="w-full min-w-0 flex-1 px-2.5 py-3 sm:px-4 sm:py-3.5">
        <AdminNotificationsProvider items={notifications}>
          {children}
        </AdminNotificationsProvider>
      </main>
    </div>
  );
}
