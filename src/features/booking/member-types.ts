import type { BookableSportId } from "@/data/units";

export type MemberBookingView = {
  reference: string;
  sportId: BookableSportId;
  sportName: string;
  sportBadge: string;
  unitId: string;
  unitName: string;
  date: string;
  dateLabel: string;
  start: number;
  slotLabel: string;
  durationMinutes: number;
  total: number;
  rackets: number;
  addOnNames: string[];
  promo?: string;
  rescheduled: boolean;
  takenByName?: string;
  isPast: boolean;
  rescheduleBlock: "cancelled" | "moved" | "late" | null;
  cancelled?: {
    reason: string;
    refund: number;
    byName?: string;
  };
  verificationToken: string;
  qrPayload: string;
  customerName: string;
  customerPhone: string;
};

export type MemberStats = {
  upcomingCount: number;
  completedCount: number;
  cancelledCount: number;
  totalHoursLabel: string;
  netSpend: number;
  favoriteSport?: string;
  nextSessionSummary?: string;
};
