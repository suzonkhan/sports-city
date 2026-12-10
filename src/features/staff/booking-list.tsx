"use client";

import {
  Basketball,
  CheckCircle2,
  CircleDot,
  Feather,
  Football,
  Goal,
  Search,
  ShieldBan,
  SlidersHorizontal,
  TennisBall,
  Trophy,
  UserCheck,
  Wallet,
  Waves,
  X,
} from "lucide-react";
import { useState } from "react";

import type { BookableSportId } from "@/data/units";
import { AdminDrawer } from "@/features/admin/drawer";
import { AdminCard, StatusChip } from "@/features/admin/primitives";
import { formatDay, formatSlot, PEAK_FROM } from "@/features/booking/rules";
import { BallBoyPicker } from "@/features/staff/ball-boy-picker";
import { BookingAdmin } from "@/features/staff/booking-admin";
import type { BookingView } from "@/features/staff/service";
import {
  bookingPaymentRows,
  CopyRefBar,
  InfoRows,
} from "@/features/staff/slot-info";
import { formatBdt } from "@/lib/format";
import { cn } from "@/lib/utils";

export type BookingListItem = BookingView & { past: boolean };

type StatusFilter = "all" | "active" | "walk-in" | "online" | "cancelled";
type TimeBandFilter = "all" | "offPeak" | "peak";
type TimingFilter = "all" | "upcoming" | "past";
type ExtrasFilter = "all" | "with-extras" | "court-only";
type MovedFilter = "all" | "moved" | "not-moved";
type SortOrder = "date-desc" | "date-asc" | "total-desc" | "total-asc";
type DrawerTab = "details" | "payment";

const sportIcons: Record<string, typeof Goal> = {
  futsal: Goal,
  football: Football,
  padel: TennisBall,
  badminton: Feather,
  basketball: Basketball,
  squash: CircleDot,
  swimming: Waves,
  cricket: Trophy,
};

const slotAssignmentKey = (
  booking: Pick<BookingView, "unitId" | "date" | "start">,
) => `${booking.unitId}|${booking.date}|${booking.start}`;

/** Full-width booking list with sport/status/search filters and schedule-style action drawer. */
export function BookingList({
  bookings,
  sports,
  courts,
  staffNames,
  ballBoys,
  assignments,
  racketRate,
  moveDates,
}: {
  bookings: BookingListItem[];
  sports: { id: BookableSportId; name: string }[];
  courts: { id: string; name: string; sport: BookableSportId }[];
  staffNames: string[];
  ballBoys: { id: string; name: string }[];
  /** Ball boy id by `${unitId}|${date}|${start}`. */
  assignments: Record<string, string>;
  racketRate: number;
  /** Given to admins only, who may move and cancel. */
  moveDates?: string[];
}) {
  const [query, setQuery] = useState("");
  const [sportFilter, setSportFilter] = useState<BookableSportId | "all">(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [courtFilter, setCourtFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [timeBand, setTimeBand] = useState<TimeBandFilter>("all");
  const [timing, setTiming] = useState<TimingFilter>("all");
  const [ballBoyFilter, setBallBoyFilter] = useState("all");
  const [staffFilter, setStaffFilter] = useState("all");
  const [extrasFilter, setExtrasFilter] = useState<ExtrasFilter>("all");
  const [movedFilter, setMovedFilter] = useState<MovedFilter>("all");
  const [minTotal, setMinTotal] = useState("");
  const [maxTotal, setMaxTotal] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("date-desc");
  const [pickedRef, setPickedRef] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [tab, setTab] = useState<DrawerTab>("details");

  const activeList = bookings.filter((b) => !b.cancelled);
  const walkInCount = activeList.filter((b) => Boolean(b.takenBy)).length;
  const onlineCount = activeList.length - walkInCount;
  const cancelledCount = bookings.length - activeList.length;
  const staffedCount = activeList.filter(
    (b) => !b.past && Boolean(assignments[slotAssignmentKey(b)]),
  ).length;

  const advancedCount = [
    courtFilter !== "all",
    dateFrom !== "",
    dateTo !== "",
    timeBand !== "all",
    timing !== "all",
    ballBoyFilter !== "all",
    staffFilter !== "all",
    extrasFilter !== "all",
    movedFilter !== "all",
    minTotal.trim() !== "",
    maxTotal.trim() !== "",
    sortOrder !== "date-desc",
  ].filter(Boolean).length;

  const hasAnyFilter =
    Boolean(query.trim()) ||
    sportFilter !== "all" ||
    statusFilter !== "all" ||
    advancedCount > 0;

  const resetAllFilters = () => {
    setQuery("");
    setSportFilter("all");
    setStatusFilter("all");
    setCourtFilter("all");
    setDateFrom("");
    setDateTo("");
    setTimeBand("all");
    setTiming("all");
    setBallBoyFilter("all");
    setStaffFilter("all");
    setExtrasFilter("all");
    setMovedFilter("all");
    setMinTotal("");
    setMaxTotal("");
    setSortOrder("date-desc");
  };

  const availableCourts =
    sportFilter === "all"
      ? courts
      : courts.filter((court) => court.sport === sportFilter);
  const sportNameById = new Map(sports.map((s) => [s.id, s.name]));

  const minAmt = minTotal.trim() === "" ? undefined : Number(minTotal);
  const maxAmt = maxTotal.trim() === "" ? undefined : Number(maxTotal);

  const normalized = query.trim().toLowerCase();
  const digits = normalized.replace(/[\s-]/g, "");

  const filtered = bookings
    .filter((b) => {
      if (sportFilter !== "all" && b.sportId !== sportFilter) return false;
      if (courtFilter !== "all" && b.unitId !== courtFilter) return false;
      if (statusFilter === "active" && b.cancelled) return false;
      if (statusFilter === "walk-in" && (b.cancelled || !b.takenBy)) {
        return false;
      }
      if (statusFilter === "online" && (b.cancelled || Boolean(b.takenBy))) {
        return false;
      }
      if (statusFilter === "cancelled" && !b.cancelled) return false;
      if (dateFrom && b.date < dateFrom) return false;
      if (dateTo && b.date > dateTo) return false;
      if (timeBand === "offPeak" && b.start >= PEAK_FROM) return false;
      if (timeBand === "peak" && b.start < PEAK_FROM) return false;
      if (timing === "upcoming" && b.past) return false;
      if (timing === "past" && !b.past) return false;

      const assignedId = assignments[slotAssignmentKey(b)];
      if (ballBoyFilter === "assigned" && !assignedId) return false;
      if (ballBoyFilter === "unassigned" && Boolean(assignedId)) return false;
      if (
        ballBoyFilter !== "all" &&
        ballBoyFilter !== "assigned" &&
        ballBoyFilter !== "unassigned" &&
        assignedId !== ballBoyFilter
      ) {
        return false;
      }

      if (staffFilter === "online" && Boolean(b.takenBy)) return false;
      if (
        staffFilter !== "all" &&
        staffFilter !== "online" &&
        b.takenBy !== staffFilter
      ) {
        return false;
      }

      const hasExtras = b.rackets > 0 || b.addOns.length > 0;
      if (extrasFilter === "with-extras" && !hasExtras) return false;
      if (extrasFilter === "court-only" && hasExtras) return false;

      if (movedFilter === "moved" && !b.moved) return false;
      if (movedFilter === "not-moved" && b.moved) return false;

      if (minAmt !== undefined && Number.isFinite(minAmt) && b.total < minAmt) {
        return false;
      }
      if (maxAmt !== undefined && Number.isFinite(maxAmt) && b.total > maxAmt) {
        return false;
      }

      if (!normalized) return true;
      return (
        b.reference.toLowerCase().includes(normalized) ||
        b.name.toLowerCase().includes(normalized) ||
        b.unit.toLowerCase().includes(normalized) ||
        b.sport.toLowerCase().includes(normalized) ||
        (/^\d+$/.test(digits) && b.phone.includes(digits))
      );
    })
    .sort((a, b) => {
      if (sortOrder === "date-asc") {
        return a.date.localeCompare(b.date) || a.start - b.start;
      }
      if (sortOrder === "total-desc") {
        return (
          b.total - a.total || b.date.localeCompare(a.date) || b.start - a.start
        );
      }
      if (sortOrder === "total-asc") {
        return (
          a.total - b.total || b.date.localeCompare(a.date) || b.start - a.start
        );
      }
      return b.date.localeCompare(a.date) || b.start - a.start;
    });

  const picked = pickedRef
    ? bookings.find((b) => b.reference === pickedRef)
    : undefined;
  const assignedBoyId = picked
    ? assignments[slotAssignmentKey(picked)]
    : undefined;
  const boyNameById = new Map(ballBoys.map((b) => [b.id, b.name]));

  const openBooking = (reference: string) => {
    setPickedRef(reference);
    setNotice(undefined);
    setTab("details");
  };

  const closeDrawer = () => {
    setPickedRef(undefined);
    setNotice(undefined);
    setTab("details");
  };

  const toggleStatus = (next: StatusFilter) => {
    setStatusFilter((prev) => (prev === next ? "all" : next));
  };

  const statusPills: {
    key: StatusFilter;
    label: string;
    count?: number;
    dotClass?: string;
  }[] = [
    { key: "all", label: "All", count: bookings.length },
    {
      key: "active",
      label: "Booked",
      count: activeList.length,
      dotClass: "bg-stage",
    },
    {
      key: "walk-in",
      label: "Walk-in",
      count: walkInCount,
      dotClass: "bg-status-paid",
    },
    {
      key: "online",
      label: "Online",
      count: onlineCount,
      dotClass: "bg-status-reserved",
    },
    {
      key: "cancelled",
      label: "Cancelled",
      count: cancelledCount,
      dotClass: "bg-status-cancelled",
    },
  ];

  const kpiBtn =
    "flex w-full items-center justify-between text-left transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

  return (
    <div className="space-y-3">
      {/* Compact interactive KPI strip */}
      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        <AdminCard
          className={cn(
            "!px-3.5 !py-2.5 transition",
            statusFilter === "all" && "ring-2 ring-admin-brand",
          )}
        >
          <button
            type="button"
            aria-pressed={statusFilter === "all"}
            onClick={() => setStatusFilter("all")}
            className={kpiBtn}
          >
            <div>
              <p className="text-xs font-medium text-admin-muted">
                All bookings
              </p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <p className="tnum text-xl leading-tight font-semibold">
                  {bookings.length}
                </p>
                <p className="text-[11px] text-admin-muted">
                  {filtered.length} shown
                </p>
              </div>
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-admin-brand-soft text-admin-brand">
              <CheckCircle2 size={17} aria-hidden="true" />
            </span>
          </button>
        </AdminCard>

        <AdminCard
          className={cn(
            "!px-3.5 !py-2.5 transition",
            statusFilter === "active" && "ring-2 ring-status-reserved",
          )}
        >
          <button
            type="button"
            aria-pressed={statusFilter === "active"}
            onClick={() => toggleStatus("active")}
            className={kpiBtn}
          >
            <div>
              <p className="text-xs font-medium text-admin-muted">
                Active bookings
              </p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <p className="tnum text-xl leading-tight font-semibold">
                  {activeList.length}
                </p>
                <p className="text-[11px] text-admin-muted">
                  {walkInCount} walk-in · {onlineCount} online
                </p>
              </div>
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-status-reserved-bg text-status-reserved">
              <Wallet size={17} aria-hidden="true" />
            </span>
          </button>
        </AdminCard>

        <AdminCard className="flex items-center justify-between !px-3.5 !py-2.5">
          <div>
            <p className="text-xs font-medium text-admin-muted">
              Ball boy assigned
            </p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <p className="tnum text-xl leading-tight font-semibold">
                {staffedCount}
              </p>
              <p className="text-[11px] text-admin-muted">Upcoming slots</p>
            </div>
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-status-paid-bg text-status-paid">
            <UserCheck size={17} aria-hidden="true" />
          </span>
        </AdminCard>

        <AdminCard
          className={cn(
            "!px-3.5 !py-2.5 transition",
            statusFilter === "cancelled" && "ring-2 ring-status-cancelled",
          )}
        >
          <button
            type="button"
            aria-pressed={statusFilter === "cancelled"}
            onClick={() => toggleStatus("cancelled")}
            className={kpiBtn}
          >
            <div>
              <p className="text-xs font-medium text-admin-muted">Cancelled</p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <p className="tnum text-xl leading-tight font-semibold">
                  {cancelledCount}
                </p>
                <p className="text-[11px] text-admin-muted">
                  Refund records kept
                </p>
              </div>
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-status-cancelled-bg text-status-cancelled">
              <ShieldBan size={17} aria-hidden="true" />
            </span>
          </button>
        </AdminCard>
      </div>

      {/* Unified full-width booking table card */}
      <AdminCard lift={false} className="overflow-hidden !p-0">
        {/* Sport tabs & status filter pills */}
        <div className="flex flex-wrap items-stretch justify-between gap-2 border-b border-admin-line/70 px-3.5">
          <nav aria-label="Sport filter" className="flex min-w-0 items-stretch">
            <ul className="scroll-thin flex items-stretch gap-1 overflow-x-auto">
              <li className="flex items-stretch">
                <button
                  type="button"
                  aria-pressed={sportFilter === "all"}
                  onClick={() => {
                    setSportFilter("all");
                    setCourtFilter("all");
                  }}
                  className={cn(
                    "flex items-center gap-1.5 border-b-2 px-3 py-3 text-xs font-semibold whitespace-nowrap transition-colors",
                    sportFilter === "all"
                      ? "border-admin-brand bg-admin-brand-soft/60 text-admin-ink"
                      : "border-transparent text-admin-muted hover:bg-admin-surface-2/60 hover:text-admin-ink",
                  )}
                >
                  All sports
                </button>
              </li>
              {sports.map((item) => {
                const Icon = sportIcons[item.id] ?? CircleDot;
                const active = sportFilter === item.id;
                return (
                  <li key={item.id} className="flex items-stretch">
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSportFilter((prev) =>
                          prev === item.id ? "all" : item.id,
                        );
                        setCourtFilter("all");
                      }}
                      className={cn(
                        "flex items-center gap-1.5 border-b-2 px-3 py-3 text-xs font-semibold whitespace-nowrap transition-colors",
                        active
                          ? "border-admin-brand bg-admin-brand-soft/60 text-admin-ink"
                          : "border-transparent text-admin-muted hover:bg-admin-surface-2/60 hover:text-admin-ink",
                      )}
                    >
                      <Icon
                        size={15}
                        aria-hidden="true"
                        className={cn(
                          "shrink-0",
                          active ? "text-admin-brand" : "text-admin-muted",
                        )}
                      />
                      <span>{item.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div
            role="group"
            aria-label="Filter bookings by status"
            className="flex flex-wrap items-center gap-1 py-2"
          >
            {statusPills.map((item) => {
              const active = statusFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    item.key === "all"
                      ? setStatusFilter("all")
                      : toggleStatus(item.key)
                  }
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition active:scale-[0.98]",
                    active
                      ? item.key === "all"
                        ? "border-admin-nav-active bg-admin-nav-active text-admin-nav-active-ink"
                        : "border-admin-brand bg-admin-brand-soft text-admin-ink"
                      : "border-admin-line bg-admin-surface text-admin-muted hover:bg-admin-surface-2 hover:text-admin-ink",
                  )}
                >
                  {item.dotClass && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-2 shrink-0 rounded-full",
                        item.dotClass,
                      )}
                    />
                  )}
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span className="tnum">{item.count}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Advanced filter toggle strip (client-side so phone numbers never enter URLs) */}
        <div className="border-b border-admin-line/70 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex min-w-64 flex-1 flex-wrap items-center gap-2">
              <div className="relative min-w-64 flex-1 sm:max-w-md">
                <label htmlFor="booking-search" className="sr-only">
                  Name, mobile number or reference
                </label>
                <Search
                  size={15}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-admin-muted"
                />
                <input
                  id="booking-search"
                  type="search"
                  autoComplete="off"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name, mobile number, reference or court…"
                  className="h-9 w-full rounded-sm border border-admin-line bg-admin-surface pr-8 pl-9 text-sm text-admin-ink placeholder:text-admin-muted"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                    className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-admin-muted hover:bg-admin-surface-2 hover:text-admin-ink"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                aria-expanded={showAdvanced}
                aria-controls="booking-advanced-filters"
                onClick={() => setShowAdvanced((open) => !open)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition active:scale-[0.98]",
                  showAdvanced || advancedCount > 0
                    ? "border-admin-brand bg-admin-brand-soft text-admin-ink"
                    : "border-admin-line bg-admin-surface text-admin-muted hover:bg-admin-surface-2 hover:text-admin-ink",
                )}
              >
                <SlidersHorizontal size={14} aria-hidden="true" />
                <span>Advanced filters</span>
                {advancedCount > 0 && (
                  <span className="tnum rounded bg-admin-nav-active px-1.5 py-0.5 text-[11px] leading-none text-admin-nav-active-ink">
                    {advancedCount}
                  </span>
                )}
              </button>

              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex h-9 items-center gap-1 rounded-md border border-admin-line bg-admin-surface px-2.5 text-xs font-semibold text-admin-muted transition hover:bg-admin-surface-2 hover:text-admin-ink"
                >
                  <X size={13} aria-hidden="true" />
                  Clear all
                </button>
              )}
            </div>

            <p
              role="status"
              className="tnum text-xs font-semibold text-admin-muted"
            >
              {filtered.length} {filtered.length === 1 ? "booking" : "bookings"}
            </p>
          </div>

          {showAdvanced && (
            <div
              id="booking-advanced-filters"
              aria-label="Advanced filters"
              className="mt-3 grid gap-3 rounded-lg border border-admin-line/80 bg-admin-surface-2/45 p-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6"
            >
              <label className="block text-xs font-semibold text-admin-muted">
                Court / ground
                <select
                  value={courtFilter}
                  onChange={(event) => setCourtFilter(event.target.value)}
                  className="mt-1 h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-2.5 text-sm font-normal text-admin-ink"
                >
                  <option value="all">All courts</option>
                  {availableCourts.map((court) => (
                    <option key={court.id} value={court.id}>
                      {sportFilter === "all"
                        ? `${sportNameById.get(court.sport) ?? court.sport} · ${court.name}`
                        : court.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-semibold text-admin-muted">
                Play date from
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(event) => setDateFrom(event.target.value)}
                  className="mt-1 h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-2.5 text-sm font-normal text-admin-ink"
                />
              </label>

              <label className="block text-xs font-semibold text-admin-muted">
                Play date to
                <input
                  type="date"
                  value={dateTo}
                  onChange={(event) => setDateTo(event.target.value)}
                  className="mt-1 h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-2.5 text-sm font-normal text-admin-ink"
                />
              </label>

              <label className="block text-xs font-semibold text-admin-muted">
                Time of day
                <select
                  value={timeBand}
                  onChange={(event) =>
                    setTimeBand(event.target.value as TimeBandFilter)
                  }
                  className="mt-1 h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-2.5 text-sm font-normal text-admin-ink"
                >
                  <option value="all">All day</option>
                  <option value="offPeak">Before 5 PM (Off-peak)</option>
                  <option value="peak">From 5 PM (Peak)</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-admin-muted">
                Schedule timing
                <select
                  value={timing}
                  onChange={(event) =>
                    setTiming(event.target.value as TimingFilter)
                  }
                  className="mt-1 h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-2.5 text-sm font-normal text-admin-ink"
                >
                  <option value="all">All times</option>
                  <option value="upcoming">Upcoming / live</option>
                  <option value="past">Past slots</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-admin-muted">
                Ball boy
                <select
                  value={ballBoyFilter}
                  onChange={(event) => setBallBoyFilter(event.target.value)}
                  className="mt-1 h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-2.5 text-sm font-normal text-admin-ink"
                >
                  <option value="all">All</option>
                  <option value="assigned">Assigned (any)</option>
                  <option value="unassigned">Unassigned</option>
                  {ballBoys.map((boy) => (
                    <option key={boy.id} value={boy.id}>
                      {boy.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-semibold text-admin-muted">
                Booked via / staff
                <select
                  value={staffFilter}
                  onChange={(event) => setStaffFilter(event.target.value)}
                  className="mt-1 h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-2.5 text-sm font-normal text-admin-ink"
                >
                  <option value="all">All channels</option>
                  <option value="online">Online</option>
                  {staffNames.map((name) => (
                    <option key={name} value={name}>
                      Walk-in: {name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-semibold text-admin-muted">
                Rackets &amp; gear
                <select
                  value={extrasFilter}
                  onChange={(event) =>
                    setExtrasFilter(event.target.value as ExtrasFilter)
                  }
                  className="mt-1 h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-2.5 text-sm font-normal text-admin-ink"
                >
                  <option value="all">All</option>
                  <option value="with-extras">With rackets or gear</option>
                  <option value="court-only">Court only</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-admin-muted">
                Rescheduled
                <select
                  value={movedFilter}
                  onChange={(event) =>
                    setMovedFilter(event.target.value as MovedFilter)
                  }
                  className="mt-1 h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-2.5 text-sm font-normal text-admin-ink"
                >
                  <option value="all">All</option>
                  <option value="moved">Moved only</option>
                  <option value="not-moved">Not moved</option>
                </select>
              </label>

              <label className="block text-xs font-semibold text-admin-muted">
                Min total (BDT)
                <input
                  type="number"
                  min={0}
                  value={minTotal}
                  onChange={(event) => setMinTotal(event.target.value)}
                  placeholder="0"
                  className="tnum mt-1 h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-2.5 text-sm font-normal text-admin-ink"
                />
              </label>

              <label className="block text-xs font-semibold text-admin-muted">
                Max total (BDT)
                <input
                  type="number"
                  min={0}
                  value={maxTotal}
                  onChange={(event) => setMaxTotal(event.target.value)}
                  placeholder="Any"
                  className="tnum mt-1 h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-2.5 text-sm font-normal text-admin-ink"
                />
              </label>

              <label className="block text-xs font-semibold text-admin-muted">
                Sort by
                <select
                  value={sortOrder}
                  onChange={(event) =>
                    setSortOrder(event.target.value as SortOrder)
                  }
                  className="mt-1 h-9 w-full rounded-sm border border-admin-line bg-admin-surface px-2.5 text-sm font-normal text-admin-ink"
                >
                  <option value="date-desc">Date (newest first)</option>
                  <option value="date-asc">Date (oldest first)</option>
                  <option value="total-desc">Total (high to low)</option>
                  <option value="total-asc">Total (low to high)</option>
                </select>
              </label>
            </div>
          )}
        </div>

        {/* Full-width table */}
        <div
          className="scroll-thin relative max-h-[72svh] overflow-auto"
          tabIndex={0}
          role="region"
          aria-label="Booking list"
        >
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 p-10 text-center">
              <p className="text-sm font-medium text-admin-ink">
                No bookings match your filters.
              </p>
              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="rounded-lg border border-admin-line bg-admin-surface px-3.5 py-1.5 text-xs font-semibold text-admin-ink hover:bg-admin-surface-2"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <table className="w-full border-separate border-spacing-0 text-sm">
              <caption className="sr-only">
                Slot bookings across all sports
              </caption>
              <thead>
                <tr>
                  {[
                    "Reference",
                    "Date & time",
                    "Sport & ground",
                    "Customer",
                    "Booked via",
                    "Ball boy",
                    "Total",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className={cn(
                        "sticky top-0 z-10 border-b border-admin-line bg-admin-surface px-3.5 py-2.5 text-left text-xs font-semibold whitespace-nowrap text-admin-muted",
                        heading === "Total" && "text-right",
                        heading === "Action" && "text-right",
                      )}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const chosen = pickedRef === item.reference;
                  const boyId = assignments[slotAssignmentKey(item)];
                  const boyName = boyId ? boyNameById.get(boyId) : undefined;
                  return (
                    <tr
                      key={item.reference}
                      className={cn(
                        "transition-colors hover:bg-admin-surface-2/60",
                        chosen && "bg-admin-brand-soft/45",
                        item.past && "opacity-75",
                      )}
                    >
                      <td className="border-b border-admin-line/70 px-3.5 py-2.5 whitespace-nowrap">
                        <span className="tnum font-semibold text-admin-ink">
                          {item.reference}
                        </span>
                        {item.moved && (
                          <span className="ml-2 rounded bg-admin-surface-2 px-1.5 py-0.5 text-[11px] font-medium text-admin-muted">
                            Moved
                          </span>
                        )}
                      </td>
                      <td className="border-b border-admin-line/70 px-3.5 py-2.5 whitespace-nowrap">
                        <span className="block font-medium text-admin-ink">
                          {formatDay(item.date)}
                        </span>
                        <span className="tnum text-xs text-admin-muted">
                          {formatSlot(item.sportId, item.start)}
                        </span>
                      </td>
                      <td className="border-b border-admin-line/70 px-3.5 py-2.5 whitespace-nowrap">
                        <span className="block font-medium text-admin-ink">
                          {item.sport}
                        </span>
                        <span className="text-xs text-admin-muted">
                          {item.unit}
                        </span>
                      </td>
                      <td className="border-b border-admin-line/70 px-3.5 py-2.5 whitespace-nowrap">
                        <span className="block font-medium text-admin-ink">
                          {item.name}
                        </span>
                        <span className="tnum text-xs text-admin-muted">
                          {item.phone}
                        </span>
                      </td>
                      <td className="border-b border-admin-line/70 px-3.5 py-2.5 text-xs whitespace-nowrap text-admin-muted">
                        {item.takenBy ? `Walk-in (${item.takenBy})` : "Online"}
                      </td>
                      <td className="border-b border-admin-line/70 px-3.5 py-2.5 text-xs whitespace-nowrap">
                        {boyName ? (
                          <span className="font-medium text-admin-ink">
                            {boyName}
                          </span>
                        ) : (
                          <span className="text-admin-muted">Unassigned</span>
                        )}
                      </td>
                      <td className="tnum border-b border-admin-line/70 px-3.5 py-2.5 text-right whitespace-nowrap">
                        <span className="font-semibold text-admin-ink">
                          {formatBdt(item.total)}
                        </span>
                        {(item.rackets > 0 || item.addOns.length > 0) && (
                          <span className="block text-[11px] text-admin-muted">
                            {[
                              item.rackets ? `${item.rackets} rackets` : "",
                              ...item.addOns,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        )}
                      </td>
                      <td className="border-b border-admin-line/70 px-3.5 py-2.5 whitespace-nowrap">
                        <StatusChip
                          tone={item.cancelled ? "cancelled" : "reserved"}
                        >
                          {item.cancelled ? "Cancelled" : "Booked"}
                        </StatusChip>
                      </td>
                      <td className="border-b border-admin-line/70 px-3.5 py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          aria-label={`Manage ${item.reference}`}
                          onClick={() => openBooking(item.reference)}
                          className="rounded-md border border-admin-line bg-admin-surface px-2.5 py-1 text-xs font-semibold text-admin-ink transition hover:border-admin-brand hover:bg-admin-surface-2 active:scale-[0.98]"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </AdminCard>

      {/* Schedule-style 2-tab drawer */}
      <AdminDrawer
        open={Boolean(picked)}
        onClose={closeDrawer}
        ariaLabel="Chosen booking"
        title={picked?.unit ?? "Booking"}
        subtitle={
          picked
            ? `${picked.sport} · ${formatDay(picked.date)}, ${formatSlot(picked.sportId, picked.start)}`
            : undefined
        }
        badge={
          picked ? (
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip tone={picked.cancelled ? "cancelled" : "reserved"}>
                {picked.cancelled ? "Cancelled" : "Booked"}
              </StatusChip>
              {picked.past && (
                <span className="text-xs font-semibold text-admin-muted">
                  Time has passed
                </span>
              )}
              <span className="tnum text-xs font-semibold text-admin-muted">
                Total {formatBdt(picked.total)}
              </span>
            </div>
          ) : undefined
        }
      >
        {picked && (
          <>
            <div
              role="tablist"
              aria-label="Booking information"
              className="mb-4 grid grid-cols-2 gap-1 rounded-lg bg-admin-surface-2 p-1"
            >
              {(
                [
                  ["details", "Slot details"],
                  ["payment", "Payment"],
                ] as const
              ).map(([id, text]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`booking-tab-${id}`}
                  aria-selected={tab === id}
                  aria-controls={`booking-panel-${id}`}
                  onClick={() => setTab(id)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-xs font-semibold transition",
                    tab === id
                      ? "bg-admin-nav-active text-admin-nav-active-ink"
                      : "text-admin-muted hover:text-admin-ink",
                  )}
                >
                  {text}
                </button>
              ))}
            </div>

            {notice && (
              <p
                role="status"
                className="mb-3 rounded-lg border border-status-paid/35 bg-status-paid-bg p-2.5 text-sm font-medium text-status-paid"
              >
                {notice}
              </p>
            )}

            {tab === "details" && (
              <div
                role="tabpanel"
                id="booking-panel-details"
                aria-labelledby="booking-tab-details"
                className="space-y-3"
              >
                {picked.past && (
                  <p className="rounded-lg border border-admin-line bg-admin-surface-2/60 p-3 text-sm text-admin-muted">
                    This time has passed. You can read the details, but ball boy
                    assignment is closed.
                  </p>
                )}

                <div className="rounded-lg border border-admin-line/70 bg-admin-surface-2/60 p-3.5">
                  <InfoRows
                    rows={[
                      ["Sport", picked.sport],
                      ["Ground", picked.unit],
                      ["Date", formatDay(picked.date)],
                      ["Time", formatSlot(picked.sportId, picked.start)],
                      ["Status", picked.cancelled ? "Cancelled" : "Booked"],
                      ["Customer", picked.name],
                      ["Mobile", picked.phone],
                      [
                        "Booked via",
                        picked.takenBy ? "Walk-in desk" : "Online",
                      ],
                      ...(picked.rackets
                        ? ([["Rackets", String(picked.rackets)]] as [
                            string,
                            string,
                          ][])
                        : []),
                      ...(picked.addOns.length
                        ? ([["Gear", picked.addOns.join(", ")]] as [
                            string,
                            string,
                          ][])
                        : []),
                      ...(picked.moved
                        ? ([["Rescheduled", "Yes"]] as [string, string][])
                        : []),
                      ...(picked.cancelled
                        ? ([
                            [
                              "Cancelled",
                              `by ${picked.cancelled.by ?? "Admin"}: ${picked.cancelled.reason}`,
                            ],
                          ] as [string, string][])
                        : []),
                    ]}
                  />
                  <CopyRefBar reference={picked.reference} />
                </div>

                {!picked.cancelled && (
                  <div className="rounded-lg border border-admin-line/70 p-3.5">
                    <BallBoyPicker
                      key={`${picked.unitId}-${picked.date}-${picked.start}-${assignedBoyId ?? ""}`}
                      slot={{
                        unitId: picked.unitId,
                        date: picked.date,
                        start: picked.start,
                      }}
                      options={ballBoys}
                      assignedId={assignedBoyId}
                      disabled={picked.past}
                      onChanged={setNotice}
                    />
                  </div>
                )}

                {moveDates && (
                  <BookingAdmin
                    key={picked.reference}
                    booking={picked}
                    dates={moveDates}
                    onDone={(message) => setNotice(message)}
                  />
                )}
              </div>
            )}

            {tab === "payment" && (
              <div
                role="tabpanel"
                id="booking-panel-payment"
                aria-labelledby="booking-tab-payment"
                className="rounded-lg border border-admin-line/70 bg-admin-surface-2/60 p-3.5"
              >
                <InfoRows rows={bookingPaymentRows(picked, racketRate)} />
              </div>
            )}
          </>
        )}
      </AdminDrawer>
    </div>
  );
}
