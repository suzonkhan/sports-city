"use client";

import {
  Basketball,
  Box,
  CircleDot,
  Clock,
  Feather,
  Football,
  Goal,
  Layers,
  LayoutGrid,
  Minus,
  Plus,
  RotateCcw,
  Search,
  TennisBall,
  Trophy,
  Waves,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { SlidingLinks } from "@/components/motion/sliding-links";
import type { StaffRole } from "@/data/staff";
import type { BookableSportId } from "@/data/units";
import { AdminCard } from "@/features/admin/primitives";
import { AdminTopbar } from "@/features/admin/topbar";
import {
  STATUS_META,
  clampVenueMinute,
  formatMinutesInput,
  parseTimeInput,
  resolveUnitAtMinute,
  searchDayBookings,
  type ResolvedCourtStatus,
  type VenueVisualStatus,
} from "@/features/admin/venue-3d-helpers";
import { VenueCourtDrawer } from "@/features/admin/venue-court-drawer";
import {
  BasketballArenaTile,
  VenueCourtTile,
} from "@/features/admin/venue-court-tile";
import type {
  Venue3DSnapshot,
  VenueUnitSchedule,
} from "@/features/admin/venue-data";
import {
  CLOSES,
  OPENS,
  formatDay,
  formatTime,
  venueClock,
} from "@/features/booking/rules";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | VenueVisualStatus;
type CoreStatusFilter = "all" | "free" | "booked" | "paying" | "blocked";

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

const QUICK_TIMES = [
  { label: "9:30 AM", minutes: 9 * 60 + 30 },
  { label: "11:00 AM", minutes: 11 * 60 },
  { label: "2:00 PM", minutes: 14 * 60 },
  { label: "5:00 PM", minutes: 17 * 60 },
  { label: "7:00 PM", minutes: 19 * 60 },
  { label: "8:30 PM", minutes: 20 * 60 + 30 },
];

function initialInspectMinute(snapshot: Venue3DSnapshot): {
  isLive: boolean;
  minute: number;
} {
  const openNow =
    snapshot.isToday &&
    snapshot.dhakaMinutes >= OPENS &&
    snapshot.dhakaMinutes < CLOSES;
  if (openNow) {
    return { isLive: true, minute: snapshot.dhakaMinutes };
  }
  return {
    isLive: false,
    minute: snapshot.isToday ? 19 * 60 : 11 * 60,
  };
}

export function Venue3DView({
  snapshot,
  staffName,
  role,
}: {
  snapshot: Venue3DSnapshot;
  staffName: string;
  role: StaffRole;
}) {
  const router = useRouter();
  const initial = useMemo(() => initialInspectMinute(snapshot), [snapshot]);

  const [isLive, setIsLive] = useState(initial.isLive);
  const [inspectMinutes, setInspectMinutes] = useState(initial.minute);
  const [nowMs, setNowMs] = useState(snapshot.serverNow);
  const [topView, setTopView] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [sportFilter, setSportFilter] = useState<"all" | BookableSportId>(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [pickedUnitId, setPickedUnitId] = useState<string>();
  const [pickedStart, setPickedStart] = useState<number>();

  const hasLiveHold = Object.keys(snapshot.holds).length > 0;

  useEffect(() => {
    if (!isLive && !hasLiveHold) return;
    const id = window.setInterval(() => {
      const now = new Date();
      setNowMs(now.getTime());
      if (isLive && snapshot.isToday) {
        const clock = venueClock(now);
        setInspectMinutes(clock.minutes);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isLive, hasLiveHold, snapshot.isToday]);

  const unitMap = useMemo(
    () => new Map(snapshot.units.map((u) => [u.id, u])),
    [snapshot.units],
  );

  const resolvedByUnitId = useMemo(() => {
    const map = new Map<string, ResolvedCourtStatus>();
    for (const unit of snapshot.units) {
      map.set(
        unit.id,
        resolveUnitAtMinute(unit, inspectMinutes, {
          isToday: snapshot.isToday,
          isLive,
          nowMs,
          bookings: snapshot.bookings,
          holds: snapshot.holds,
        }),
      );
    }
    return map;
  }, [snapshot, inspectMinutes, isLive, nowMs]);

  const visibleUnitsForCount = useMemo(() => {
    return snapshot.units.filter((u) => {
      if (u.id === "basketball-half-a" || u.id === "basketball-half-b") {
        return false;
      }
      if (sportFilter !== "all" && u.sport !== sportFilter) return false;
      return true;
    });
  }, [snapshot.units, sportFilter]);

  const counts = useMemo(() => {
    const tally: Record<VenueVisualStatus, number> = {
      free: 0,
      booked: 0,
      playing: 0,
      ending: 0,
      paying: 0,
      blocked: 0,
      closed: 0,
    };
    for (const unit of visibleUnitsForCount) {
      const res = resolvedByUnitId.get(unit.id);
      if (res) tally[res.visual] += 1;
    }
    return tally;
  }, [visibleUnitsForCount, resolvedByUnitId]);

  const totalBookedCount = counts.booked + counts.playing + counts.ending;

  const searchHits = useMemo(
    () => searchDayBookings(snapshot.bookings, snapshot.units, searchQuery),
    [snapshot.bookings, snapshot.units, searchQuery],
  );

  const openUnit = (unitId: string, overrideStart?: number) => {
    const unit = unitMap.get(unitId);
    if (!unit) return;
    const res = resolvedByUnitId.get(unitId);
    setPickedUnitId(unitId);
    setPickedStart(overrideStart ?? res?.cell?.start ?? unit.cells[0]?.start);
  };

  const openBasketball = () => {
    const halfA = resolvedByUnitId.get("basketball-half-a");
    const halfB = resolvedByUnitId.get("basketball-half-b");
    const full = resolvedByUnitId.get("basketball-full");
    if (halfA?.booking?.unitId === "basketball-half-a") {
      openUnit("basketball-half-a", halfA.cell?.start);
    } else if (halfB?.booking?.unitId === "basketball-half-b") {
      openUnit("basketball-half-b", halfB.cell?.start);
    } else {
      openUnit("basketball-full", full?.cell?.start);
    }
  };

  const matchesStatus = (res: ResolvedCourtStatus | undefined) => {
    if (!res || statusFilter === "all") return true;
    if (statusFilter === "booked") return res.baseState === "booked";
    return res.visual === statusFilter;
  };

  const isDimmed = (unit: VenueUnitSchedule) => {
    if (statusFilter === "all") return false;
    if (unit.sport === "basketball") {
      return (
        !matchesStatus(resolvedByUnitId.get("basketball-full")) &&
        !matchesStatus(resolvedByUnitId.get("basketball-half-a")) &&
        !matchesStatus(resolvedByUnitId.get("basketball-half-b"))
      );
    }
    return !matchesStatus(resolvedByUnitId.get(unit.id));
  };

  const showSport = (sport: BookableSportId) =>
    sportFilter === "all" || sportFilter === sport;

  const padelOutdoor = snapshot.units.filter(
    (u) => u.sport === "padel" && u.area === "outdoor",
  );
  const padelIndoor = snapshot.units.filter(
    (u) => u.sport === "padel" && u.area === "indoor",
  );
  const futsalUnits = snapshot.units.filter((u) => u.sport === "futsal");
  const footballUnits = snapshot.units.filter((u) => u.sport === "football");
  const badmintonUnits = snapshot.units.filter((u) => u.sport === "badminton");
  const squashUnits = snapshot.units.filter((u) => u.sport === "squash");
  const swimmingUnit = snapshot.units.find((u) => u.sport === "swimming");
  const cricketIndoor = snapshot.units.filter(
    (u) => u.sport === "cricket" && u.area === "indoor",
  );
  const cricketOutdoor = snapshot.units.filter(
    (u) => u.sport === "cricket" && u.area === "outdoor",
  );
  const cricketConcrete = snapshot.units.filter(
    (u) => u.sport === "cricket" && u.area === "concrete",
  );
  const cricketField = snapshot.units.find(
    (u) => u.sport === "cricket" && u.area === "field",
  );

  const weekendSet = useMemo(
    () => new Set(snapshot.weekendDates),
    [snapshot.weekendDates],
  );

  const headerStatusPills: {
    key: CoreStatusFilter;
    label: string;
    count?: number;
    dotClass?: string;
  }[] = [
    { key: "all", label: "All" },
    {
      key: "free",
      label: "Free",
      count: counts.free,
      dotClass: "border border-admin-muted/45 bg-admin-surface",
    },
    {
      key: "booked",
      label: "Booked",
      count: totalBookedCount,
      dotClass: "bg-stage",
    },
    {
      key: "paying",
      label: "Paying",
      count: counts.paying,
      dotClass: "bg-status-pending",
    },
    {
      key: "blocked",
      label: "Blocked",
      count: counts.blocked,
      dotClass: "bg-status-cancelled",
    },
  ];

  const legendItems: { key: VenueVisualStatus; label: string }[] = [
    { key: "free", label: "Free" },
    { key: "booked", label: "Booked" },
    { key: "playing", label: "Playing now" },
    { key: "ending", label: "Ending soon" },
    { key: "paying", label: "Paying hold" },
    { key: "blocked", label: "Blocked" },
  ];

  const subtitle = isLive
    ? `Live · ${formatDay(snapshot.date)} at ${formatTime(inspectMinutes)}`
    : `Viewing ${formatDay(snapshot.date)} at ${formatTime(inspectMinutes)} · switch to Live or change time below`;

  return (
    <div className="rise space-y-3">
      <AdminTopbar
        title="3D Live View"
        subtitle={subtitle}
        staffName={staffName}
        role={role}
        exportName={`abg-venue-${snapshot.date}-${formatMinutesInput(inspectMinutes).replace(":", "")}`}
        exportRows={() => [
          ["Sport", "Court / Field", "Area", "Time", "Status", "Detail"],
          ...visibleUnitsForCount.map((u) => {
            const res = resolvedByUnitId.get(u.id)!;
            return [
              u.sportName,
              u.name,
              u.area ?? "standard",
              formatTime(inspectMinutes),
              STATUS_META[res.visual].label,
              res.booking
                ? `${res.booking.name} (${res.booking.reference})`
                : (res.subCaption ?? res.caption),
            ];
          }),
        ]}
      />

      {/* Unified header card matching /admin/schedule */}
      <AdminCard lift={false} className="!p-0">
        {/* Band 1: Full-height sport tabs & booking status filter pills */}
        <div className="flex flex-wrap items-stretch justify-between gap-2 border-b border-admin-line/70 px-3.5">
          <nav aria-label="Sport" className="flex min-w-0 items-stretch">
            <ul className="scroll-thin flex items-stretch gap-1 overflow-x-auto">
              <li className="flex items-stretch">
                <button
                  type="button"
                  aria-pressed={sportFilter === "all"}
                  onClick={() => setSportFilter("all")}
                  className={cn(
                    "flex items-center gap-1.5 border-b-2 px-3 py-3 text-xs font-semibold whitespace-nowrap transition-colors",
                    sportFilter === "all"
                      ? "border-admin-brand bg-admin-brand-soft/60 text-admin-ink"
                      : "border-transparent text-admin-muted hover:bg-admin-surface-2/60 hover:text-admin-ink",
                  )}
                >
                  <LayoutGrid
                    size={15}
                    aria-hidden="true"
                    className={cn(
                      "shrink-0",
                      sportFilter === "all"
                        ? "text-admin-brand"
                        : "text-admin-muted",
                    )}
                  />
                  <span>All sports</span>
                </button>
              </li>
              {snapshot.sports.map((item) => {
                const Icon = sportIcons[item.id] ?? CircleDot;
                const active = sportFilter === item.id;
                return (
                  <li key={item.id} className="flex items-stretch">
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSportFilter(active ? "all" : item.id)}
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
            aria-label="Filter slots by status"
            className="flex flex-wrap items-center gap-1 py-2"
          >
            {headerStatusPills.map((item) => {
              const active = statusFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    item.key === "all"
                      ? setStatusFilter("all")
                      : setStatusFilter(active ? "all" : item.key)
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

        {/* Band 2: Sliding date selector strip + live time & camera controls */}
        <div className="border-b border-admin-line/70 px-3.5 py-2.5">
          <SlidingLinks
            label="Day"
            scrollLabels={["Earlier days", "Later days"]}
            header={
              <>
                <p className="mr-auto flex items-center gap-2.5 px-0.5">
                  <span className="text-xs font-semibold tracking-widest text-admin-muted uppercase">
                    Select date
                  </span>
                  <span className="rounded-md bg-admin-surface-2 px-2.5 py-1 text-xs font-bold text-admin-ink">
                    {formatDay(snapshot.date)}
                  </span>
                </p>

                {/* Live / Time-travel controls */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={isLive}
                    onClick={() => {
                      if (!snapshot.isToday) {
                        router.push(`/admin/venue?date=${snapshot.dates[0]}`);
                        return;
                      }
                      const now = new Date();
                      setNowMs(now.getTime());
                      const clock = venueClock(now);
                      if (clock.minutes >= OPENS && clock.minutes < CLOSES) {
                        setIsLive(true);
                        setInspectMinutes(clock.minutes);
                      } else {
                        setIsLive(false);
                        setInspectMinutes(19 * 60);
                      }
                    }}
                    className={cn(
                      "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition",
                      isLive
                        ? "border-status-paid bg-status-paid-bg text-status-paid"
                        : "border-admin-line bg-admin-surface text-admin-ink hover:bg-admin-surface-2",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-2 rounded-full",
                        isLive
                          ? "live-dot bg-status-paid"
                          : "bg-admin-muted/60",
                      )}
                    />
                    Live
                  </button>

                  <div className="flex h-8 items-center rounded-lg border border-admin-line bg-admin-surface">
                    <button
                      type="button"
                      title="Earlier 30 minutes"
                      onClick={() => {
                        setIsLive(false);
                        setInspectMinutes((m) => clampVenueMinute(m - 30));
                      }}
                      className="px-2 py-1 text-xs font-semibold text-admin-muted hover:text-admin-ink"
                    >
                      −30m
                      <span className="sr-only"> (earlier 30 minutes)</span>
                    </button>
                    <label className="flex items-center gap-1 border-x border-admin-line px-2 py-1 text-xs">
                      <Clock
                        size={12}
                        aria-hidden="true"
                        className="text-admin-muted"
                      />
                      <span className="sr-only">Inspect time</span>
                      <input
                        type="time"
                        aria-label="Inspect time"
                        min="08:00"
                        max="22:59"
                        value={formatMinutesInput(inspectMinutes)}
                        onChange={(e) => {
                          const parsed = parseTimeInput(e.target.value);
                          if (parsed !== null) {
                            setIsLive(false);
                            setInspectMinutes(parsed);
                          }
                        }}
                        className="tnum bg-transparent text-xs font-semibold text-admin-ink focus:outline-none"
                      />
                    </label>
                    <button
                      type="button"
                      title="Later 30 minutes"
                      onClick={() => {
                        setIsLive(false);
                        setInspectMinutes((m) => clampVenueMinute(m + 30));
                      }}
                      className="px-2 py-1 text-xs font-semibold text-admin-muted hover:text-admin-ink"
                    >
                      +30m<span className="sr-only"> (later 30 minutes)</span>
                    </button>
                  </div>

                  {/* Camera & Zoom controls */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setZoom((z) =>
                          Math.max(0.7, Number((z - 0.1).toFixed(2))),
                        )
                      }
                      aria-label="Zoom out"
                      className="grid size-8 place-items-center rounded-lg border border-admin-line bg-admin-surface text-admin-ink transition hover:bg-admin-surface-2"
                    >
                      <Minus size={13} aria-hidden="true" />
                    </button>
                    <span className="tnum min-w-10 text-center text-xs font-medium text-admin-muted">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setZoom((z) =>
                          Math.min(1.4, Number((z + 0.1).toFixed(2))),
                        )
                      }
                      aria-label="Zoom in"
                      className="grid size-8 place-items-center rounded-lg border border-admin-line bg-admin-surface text-admin-ink transition hover:bg-admin-surface-2"
                    >
                      <Plus size={13} aria-hidden="true" />
                    </button>
                    {zoom !== 1 && (
                      <button
                        type="button"
                        onClick={() => setZoom(1)}
                        aria-label="Reset zoom"
                        className="grid size-8 place-items-center rounded-lg border border-admin-line bg-admin-surface text-admin-muted transition hover:bg-admin-surface-2 hover:text-admin-ink"
                      >
                        <RotateCcw size={12} aria-hidden="true" />
                      </button>
                    )}
                    <div
                      role="group"
                      aria-label="Floor perspective"
                      className="flex h-8 items-center gap-0.5 rounded-lg bg-admin-surface-2 p-0.5"
                    >
                      <button
                        type="button"
                        aria-pressed={topView}
                        onClick={() => setTopView(true)}
                        className={cn(
                          "inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition",
                          topView
                            ? "bg-admin-surface font-bold text-admin-ink shadow-xs"
                            : "font-medium text-admin-muted hover:text-admin-ink",
                        )}
                      >
                        <Layers size={12} aria-hidden="true" />
                        Top view
                      </button>
                      <button
                        type="button"
                        aria-pressed={!topView}
                        onClick={() => setTopView(false)}
                        className={cn(
                          "inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition",
                          !topView
                            ? "bg-admin-surface font-bold text-admin-ink shadow-xs"
                            : "font-medium text-admin-muted hover:text-admin-ink",
                        )}
                      >
                        <Box size={12} aria-hidden="true" />
                        3D view
                      </button>
                    </div>
                  </div>
                </div>
              </>
            }
            itemClassName="min-w-16 flex-col rounded-lg border border-admin-line bg-admin-surface py-1.5 leading-tight text-admin-ink hover:border-admin-brand data-on:border-transparent data-on:bg-transparent data-on:text-stage-foreground"
            pillClassName="rounded-lg bg-stage text-stage-foreground"
            items={snapshot.dates.map((d, index) => {
              const [weekday, dayNum, month] = formatDay(d)
                .replace(",", "")
                .split(" ");
              const weekend = weekendSet.has(d);
              return {
                href: `/admin/venue?date=${d}`,
                current: d === snapshot.date,
                label: (
                  <>
                    <span
                      className={cn(
                        "text-[0.6875rem] font-bold uppercase group-data-on:text-stage-muted-foreground",
                        weekend ? "text-status-pending" : "text-admin-muted",
                      )}
                    >
                      {index === 0 ? "Today" : weekday}
                    </span>
                    <span className="font-heading text-lg font-extrabold">
                      {dayNum}
                    </span>
                    <span className="text-[0.6875rem]">{month}</span>
                    {weekend && <span className="sr-only">, weekend</span>}
                  </>
                ),
              };
            })}
          />
        </div>

        {/* Band 3: Search bookings, quick time presets, and view links */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5">
          <div className="relative min-w-60 flex-1 sm:max-w-sm">
            <Search
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-admin-muted"
            />
            <input
              type="search"
              aria-label="Search bookings on this day"
              placeholder="Find booking ref, mobile, name or court…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 w-full rounded-lg border border-admin-line bg-admin-surface pr-8 pl-8 text-xs text-admin-ink placeholder:text-admin-muted"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-admin-muted hover:text-admin-ink"
              >
                <X size={13} aria-hidden="true" />
              </button>
            )}

            {searchHits.length > 0 && (
              <div
                role="listbox"
                aria-label="Matching bookings"
                className="absolute top-full right-0 left-0 z-30 mt-1 max-h-64 overflow-y-auto rounded-xl border border-admin-line bg-admin-surface p-1.5 shadow-admin-pop"
              >
                {searchHits.map((hit) => (
                  <button
                    key={hit.booking.reference}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onClick={() => {
                      setIsLive(false);
                      setInspectMinutes(hit.start);
                      openUnit(hit.unitId, hit.start);
                      setSearchQuery("");
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-admin-surface-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-admin-ink">
                        {hit.booking.name}{" "}
                        <span className="font-normal text-admin-muted">
                          · {hit.booking.phone}
                        </span>
                      </p>
                      <p className="truncate text-[11px] text-admin-muted">
                        {hit.booking.sport} · {hit.unitName} ·{" "}
                        {formatTime(hit.start)}
                      </p>
                    </div>
                    <span className="tnum shrink-0 rounded bg-admin-surface-2 px-1.5 py-0.5 text-[11px] font-semibold text-admin-ink">
                      {hit.booking.reference}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Quick time presets"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-admin-surface-2 p-1"
            >
              {QUICK_TIMES.map((preset) => {
                const active =
                  !isLive && Math.abs(inspectMinutes - preset.minutes) < 15;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setIsLive(false);
                      setInspectMinutes(preset.minutes);
                    }}
                    className={cn(
                      "tnum rounded-md px-2 py-1 text-[11px] whitespace-nowrap transition",
                      active
                        ? "bg-admin-surface font-bold text-admin-ink shadow-xs"
                        : "font-medium text-admin-muted hover:text-admin-ink",
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <Link
              href={`/admin/schedule?date=${snapshot.date}`}
              className="rounded-lg border border-admin-line bg-admin-surface px-2.5 py-1.5 text-xs font-semibold text-admin-ink transition hover:bg-admin-surface-2"
            >
              Schedule matrix
            </Link>
          </div>
        </div>
      </AdminCard>

      {/* 3D Venue Stage */}
      <div
        role="region"
        aria-label="3D Venue Floor"
        className="on-stage venue-stage scroll-thin relative overflow-auto rounded-2xl border border-admin-line/80 p-4 pb-8 shadow-admin-card sm:p-6 sm:pb-10"
      >
        <div
          className="venue-floor mx-auto w-full max-w-6xl min-w-[780px] origin-top"
          style={{
            transform: `perspective(2200px) ${topView ? "rotateX(0deg)" : "rotateX(34deg)"} scale(${zoom})`,
          }}
        >
          <div className="grid gap-3.5">
            {/* Row 1: Padel Complex */}
            {showSport("padel") && (
              <div className="grid gap-3.5 lg:grid-cols-12">
                <section
                  aria-label="Padel Outdoor"
                  className="rounded-xl border border-stage-foreground/15 bg-stage/35 p-3 lg:col-span-7"
                >
                  <header className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wider text-stage-muted-foreground uppercase">
                    <span>Padel · Outdoor</span>
                    <span className="tnum">{padelOutdoor.length} courts</span>
                  </header>
                  <div className="grid grid-cols-4 gap-2">
                    {padelOutdoor.map((unit) => (
                      <VenueCourtTile
                        key={unit.id}
                        unit={unit}
                        resolved={resolvedByUnitId.get(unit.id)!}
                        sizeClass="h-20"
                        dimmed={isDimmed(unit)}
                        selected={pickedUnitId === unit.id}
                        onSelect={() => openUnit(unit.id)}
                      />
                    ))}
                  </div>
                </section>

                <section
                  aria-label="Padel Indoor"
                  className="rounded-xl border border-stage-foreground/15 bg-stage/35 p-3 lg:col-span-5"
                >
                  <header className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wider text-stage-muted-foreground uppercase">
                    <span>Padel · Indoor</span>
                    <span className="tnum">{padelIndoor.length} courts</span>
                  </header>
                  <div className="grid grid-cols-4 gap-2">
                    {padelIndoor.map((unit) => (
                      <VenueCourtTile
                        key={unit.id}
                        unit={unit}
                        resolved={resolvedByUnitId.get(unit.id)!}
                        sizeClass="h-20"
                        dimmed={isDimmed(unit)}
                        selected={pickedUnitId === unit.id}
                        onSelect={() => openUnit(unit.id)}
                      />
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* Row 2: Futsal, Badminton, Squash */}
            {(showSport("futsal") ||
              showSport("badminton") ||
              showSport("squash")) && (
              <div className="grid gap-3.5 lg:grid-cols-12">
                {showSport("futsal") && (
                  <section
                    aria-label="Futsal"
                    className={cn(
                      "rounded-xl border border-stage-foreground/15 bg-stage/35 p-3",
                      sportFilter === "futsal"
                        ? "lg:col-span-12"
                        : "lg:col-span-4",
                    )}
                  >
                    <header className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wider text-stage-muted-foreground uppercase">
                      <span>Futsal · Main &amp; South</span>
                      <span className="tnum">{futsalUnits.length} fields</span>
                    </header>
                    <div className="grid grid-cols-3 gap-2">
                      {futsalUnits.map((unit) => (
                        <VenueCourtTile
                          key={unit.id}
                          unit={unit}
                          resolved={resolvedByUnitId.get(unit.id)!}
                          sizeClass="h-24"
                          dimmed={isDimmed(unit)}
                          selected={pickedUnitId === unit.id}
                          onSelect={() => openUnit(unit.id)}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {showSport("badminton") && (
                  <section
                    aria-label="Badminton"
                    className={cn(
                      "rounded-xl border border-stage-foreground/15 bg-stage/35 p-3",
                      sportFilter === "badminton"
                        ? "lg:col-span-12"
                        : "lg:col-span-5",
                    )}
                  >
                    <header className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wider text-stage-muted-foreground uppercase">
                      <span>Badminton · Indoor</span>
                      <span className="tnum">
                        {badmintonUnits.length} courts
                      </span>
                    </header>
                    <div className="grid grid-cols-4 gap-2">
                      {badmintonUnits.map((unit) => (
                        <VenueCourtTile
                          key={unit.id}
                          unit={unit}
                          resolved={resolvedByUnitId.get(unit.id)!}
                          sizeClass="h-20"
                          dimmed={isDimmed(unit)}
                          selected={pickedUnitId === unit.id}
                          onSelect={() => openUnit(unit.id)}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {showSport("squash") && (
                  <section
                    aria-label="Squash"
                    className={cn(
                      "rounded-xl border border-stage-foreground/15 bg-stage/35 p-3",
                      sportFilter === "squash"
                        ? "lg:col-span-12"
                        : "lg:col-span-3",
                    )}
                  >
                    <header className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wider text-stage-muted-foreground uppercase">
                      <span>Squash</span>
                      <span className="tnum">{squashUnits.length} courts</span>
                    </header>
                    <div className="grid grid-cols-3 gap-2">
                      {squashUnits.map((unit) => (
                        <VenueCourtTile
                          key={unit.id}
                          unit={unit}
                          resolved={resolvedByUnitId.get(unit.id)!}
                          sizeClass="h-24"
                          dimmed={isDimmed(unit)}
                          selected={pickedUnitId === unit.id}
                          onSelect={() => openUnit(unit.id)}
                        />
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* Row 3: Basketball, Swimming Pool, Football */}
            {(showSport("basketball") ||
              showSport("swimming") ||
              showSport("football")) && (
              <div className="grid gap-3.5 lg:grid-cols-12">
                {showSport("basketball") && (
                  <section
                    aria-label="Basketball Arena"
                    className={cn(
                      "rounded-xl border border-stage-foreground/15 bg-stage/35 p-3",
                      sportFilter === "basketball"
                        ? "lg:col-span-12"
                        : "lg:col-span-4",
                    )}
                  >
                    <header className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wider text-stage-muted-foreground uppercase">
                      <span>Basketball Arena</span>
                      <span>Indoor</span>
                    </header>
                    <BasketballArenaTile
                      fullStatus={resolvedByUnitId.get("basketball-full")!}
                      halfAStatus={resolvedByUnitId.get("basketball-half-a")!}
                      halfBStatus={resolvedByUnitId.get("basketball-half-b")!}
                      dimmed={
                        statusFilter !== "all" &&
                        isDimmed(unitMap.get("basketball-full")!)
                      }
                      selected={pickedUnitId?.startsWith("basketball-")}
                      onSelect={openBasketball}
                    />
                  </section>
                )}

                {showSport("swimming") && swimmingUnit && (
                  <section
                    aria-label="Swimming Pool"
                    className={cn(
                      "rounded-xl border border-stage-foreground/15 bg-stage/35 p-3",
                      sportFilter === "swimming"
                        ? "lg:col-span-12"
                        : "lg:col-span-3",
                    )}
                  >
                    <header className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wider text-stage-muted-foreground uppercase">
                      <span>Swimming Pool</span>
                      <span>Shared passes</span>
                    </header>
                    <VenueCourtTile
                      unit={swimmingUnit}
                      resolved={resolvedByUnitId.get(swimmingUnit.id)!}
                      sizeClass="h-28 w-full"
                      dimmed={isDimmed(swimmingUnit)}
                      selected={pickedUnitId === swimmingUnit.id}
                      onSelect={() => openUnit(swimmingUnit.id)}
                    />
                  </section>
                )}

                {showSport("football") && (
                  <section
                    aria-label="Football South Zone"
                    className={cn(
                      "rounded-xl border border-stage-foreground/15 bg-stage/35 p-3",
                      sportFilter === "football"
                        ? "lg:col-span-12"
                        : "lg:col-span-5",
                    )}
                  >
                    <header className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wider text-stage-muted-foreground uppercase">
                      <span>Football · South Zone</span>
                      <span className="tnum">2 floodlit pitches</span>
                    </header>
                    <div className="grid grid-cols-2 gap-2.5">
                      {footballUnits.map((unit) => (
                        <VenueCourtTile
                          key={unit.id}
                          unit={unit}
                          resolved={resolvedByUnitId.get(unit.id)!}
                          sizeClass="h-28"
                          dimmed={isDimmed(unit)}
                          selected={pickedUnitId === unit.id}
                          onSelect={() => openUnit(unit.id)}
                        />
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* Row 4: Cricket Complex */}
            {showSport("cricket") && (
              <section
                aria-label="Cricket Complex"
                className="rounded-xl border border-stage-foreground/15 bg-stage/35 p-3"
              >
                <header className="mb-2 flex items-center justify-between text-xs font-semibold tracking-wider text-stage-muted-foreground uppercase">
                  <span>Cricket Complex</span>
                  <span className="tnum">20 nets · 1 full-day field</span>
                </header>
                <div className="grid gap-3 lg:grid-cols-12">
                  <div className="space-y-2 lg:col-span-9">
                    <div className="grid grid-cols-7 gap-1.5">
                      {cricketIndoor.map((unit) => (
                        <VenueCourtTile
                          key={unit.id}
                          unit={unit}
                          resolved={resolvedByUnitId.get(unit.id)!}
                          sizeClass="h-20"
                          dimmed={isDimmed(unit)}
                          selected={pickedUnitId === unit.id}
                          onSelect={() => openUnit(unit.id)}
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
                      {cricketOutdoor.map((unit) => (
                        <VenueCourtTile
                          key={unit.id}
                          unit={unit}
                          resolved={resolvedByUnitId.get(unit.id)!}
                          sizeClass="h-20"
                          dimmed={isDimmed(unit)}
                          selected={pickedUnitId === unit.id}
                          onSelect={() => openUnit(unit.id)}
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 sm:max-w-xs">
                      {cricketConcrete.map((unit) => (
                        <VenueCourtTile
                          key={unit.id}
                          unit={unit}
                          resolved={resolvedByUnitId.get(unit.id)!}
                          sizeClass="h-18"
                          dimmed={isDimmed(unit)}
                          selected={pickedUnitId === unit.id}
                          onSelect={() => openUnit(unit.id)}
                        />
                      ))}
                    </div>
                  </div>
                  {cricketField && (
                    <div className="flex flex-col lg:col-span-3">
                      <VenueCourtTile
                        unit={cricketField}
                        resolved={resolvedByUnitId.get(cricketField.id)!}
                        sizeClass="h-full min-h-36 w-full"
                        dimmed={isDimmed(cricketField)}
                        selected={pickedUnitId === cricketField.id}
                        onSelect={() => openUnit(cricketField.id)}
                      />
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Live 3D status legend */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="3D court status legend"
          className="flex flex-wrap items-center gap-1.5"
        >
          {legendItems.map((item) => {
            const active = statusFilter === item.key;
            const meta = STATUS_META[item.key];
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(active ? "all" : item.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                  active
                    ? cn(
                        "border-admin-brand bg-admin-brand-soft text-admin-ink ring-2",
                        meta.ringClass,
                      )
                    : "border-admin-line bg-admin-surface text-admin-ink hover:bg-admin-surface-2",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2.5 shrink-0 rounded-full",
                    meta.dotClass,
                  )}
                />
                <span>{item.label}</span>
                <span className="tnum text-admin-muted">
                  {counts[item.key]}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-admin-muted">
          Click any court, field, pool, or net to see all slots, take a walk-in,
          move, or block it.
        </p>
      </div>

      <VenueCourtDrawer
        unit={pickedUnitId ? unitMap.get(pickedUnitId) : undefined}
        allUnits={snapshot.units}
        selectedStart={pickedStart}
        onSelectStart={setPickedStart}
        onSwitchUnit={(nextId) => {
          setPickedUnitId(nextId);
          const nextUnit = unitMap.get(nextId);
          if (
            nextUnit &&
            !nextUnit.cells.some((c) => c.start === pickedStart)
          ) {
            setPickedStart(nextUnit.cells[0]?.start);
          }
        }}
        onClose={() => {
          setPickedUnitId(undefined);
          setPickedStart(undefined);
        }}
        snapshot={snapshot}
        inspectMinutes={inspectMinutes}
        isLive={isLive}
        nowMs={nowMs}
      />
    </div>
  );
}
