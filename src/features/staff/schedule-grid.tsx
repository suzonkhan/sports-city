"use client";

import {
  Basketball,
  CheckCircle2,
  CircleDot,
  Clock,
  EyeOff,
  Feather,
  Football,
  Goal,
  ShieldBan,
  TennisBall,
  Trophy,
  Wallet,
  Waves,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { SlidingLinks } from "@/components/motion/sliding-links";
import type { BookableSportId } from "@/data/units";
import { AdminDrawer } from "@/features/admin/drawer";
import { AdminCard, StatusChip } from "@/features/admin/primitives";
import {
  formatDay,
  formatSlot,
  formatTime,
  PEAK_FROM,
  slotMinutes,
} from "@/features/booking/rules";
import { BookingAdmin } from "@/features/staff/booking-admin";
import { BallBoyPicker } from "@/features/staff/ball-boy-picker";
import type {
  BlockView,
  BookingView,
  daySchedule,
  HoldView,
} from "@/features/staff/service";
import {
  SlotBlockForm,
  UnblockSlotButton,
} from "@/features/staff/slot-block-form";
import {
  bookingPaymentRows,
  CopyRefBar,
  InfoRows,
} from "@/features/staff/slot-info";
import { WalkInForm } from "@/features/staff/walk-in-form";
import { formatBdt } from "@/lib/format";
import { cn } from "@/lib/utils";

type Rows = ReturnType<typeof daySchedule>;
export type NavOption = {
  key: string;
  text: string;
  href: string;
  current: boolean;
  weekend?: boolean;
};

type TimeWindow = "all" | "day" | "evening";

const timeWindows: { id: TimeWindow; label: string }[] = [
  { id: "all", label: "All day" },
  { id: "day", label: "Before 5 PM" },
  { id: "evening", label: "From 5 PM" },
];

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

type SlotFilter =
  "All" | "Free" | "Booked" | "Paying" | "Blocked" | "HeldOrBlocked";

type DrawerTab = "details" | "payment";

const labels = {
  free: "Free",
  booked: "Booked",
  held: "Paying",
  blocked: "Blocked",
};

const statusTone = {
  free: "paid",
  booked: "reserved",
  held: "pending",
  blocked: "cancelled",
} as const;

function formatHoldRemaining(expiresAt: number | undefined, nowMs: number) {
  if (!expiresAt || !nowMs) return "10 min hold";
  const remainingSec = Math.max(0, Math.floor((expiresAt - nowMs) / 1000));
  if (remainingSec === 0) return "Expiring…";
  const min = Math.floor(remainingSec / 60);
  const sec = remainingSec % 60;
  return `${min}m ${String(sec).padStart(2, "0")}s left`;
}

const dhakaStamp = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Dhaka",
});

/** Full-width interactive schedule matrix with status filters and action drawer. */
export function ScheduleGrid({
  sport,
  sportName,
  date,
  rows,
  bookings,
  holds = {},
  blocks = {},
  ballBoys = [],
  assignments = {},
  racketRate,
  serverNow = 0,
  moveDates,
  sportOptions,
  dayOptions,
}: {
  sport: BookableSportId;
  sportName: string;
  date: string;
  rows: Rows;
  bookings: Record<string, BookingView>;
  holds?: Record<string, HoldView>;
  blocks?: Record<string, BlockView>;
  ballBoys?: { id: string; name: string }[];
  /** Ball boy id by `${unitId}|${start}` for the chosen day. */
  assignments?: Record<string, string>;
  racketRate: number;
  serverNow?: number;
  /** Given to admins only, who may move, cancel, block and unblock. */
  moveDates?: string[];
  sportOptions: NavOption[];
  dayOptions: NavOption[];
}) {
  const [picked, setPicked] = useState<{ unitId: string; start: number }>();
  const [notice, setNotice] = useState<string>();
  const [filter, setFilter] = useState<SlotFilter>("All");
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("all");
  const [hideEnded, setHideEnded] = useState(false);
  const [hovered, setHovered] = useState<{
    unitId: string;
    start: number;
  } | null>(null);
  const [freeTab, setFreeTab] = useState<"book" | "block">("book");
  const [tab, setTab] = useState<DrawerTab>("details");
  const [nowMs, setNowMs] = useState(serverNow);

  const hasLiveHold = rows.some((row) =>
    row.cells.some((item) => item.state === "held"),
  );

  useEffect(() => {
    if (!hasLiveHold) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasLiveHold]);

  const unit = rows.find((row) => row.id === picked?.unitId);
  const cell = unit?.cells.find((item) => item.start === picked?.start);
  const booking = cell?.reference ? bookings[cell.reference] : undefined;
  const holdInfo = cell?.holdId ? holds[cell.holdId] : undefined;
  const blockInfo = cell?.blockId ? blocks[cell.blockId] : undefined;
  const assignedBoy =
    unit && cell ? assignments[`${unit.id}|${cell.start}`] : undefined;
  const isFreeAction = Boolean(
    cell && cell.state === "free" && !cell.past && moveDates,
  );

  let freeCount = 0;
  let bookedCount = 0;
  let walkInCount = 0;
  let onlineCount = 0;
  let heldCount = 0;
  let blockedCount = 0;

  for (const row of rows) {
    for (const item of row.cells) {
      if (item.state === "free") {
        freeCount += 1;
      } else if (item.state === "booked") {
        bookedCount += 1;
        const view = item.reference ? bookings[item.reference] : undefined;
        if (view?.takenBy) walkInCount += 1;
        else onlineCount += 1;
      } else if (item.state === "held") {
        heldCount += 1;
      } else if (item.state === "blocked") {
        blockedCount += 1;
      }
    }
  }

  const openCourts = rows.filter((row) =>
    row.cells.some((item) => item.reason !== "Court closed"),
  ).length;

  const matchesFilter = (item: Rows[number]["cells"][number]) => {
    if (filter === "All") return true;
    if (filter === "Free") return item.state === "free";
    if (filter === "Booked") return item.state === "booked";
    if (filter === "Paying") return item.state === "held";
    if (filter === "Blocked") return item.state === "blocked";
    return item.state === "held" || item.state === "blocked";
  };

  const windowColIndices = rows[0].cells
    .map((_, colIdx) => colIdx)
    .filter((colIdx) => {
      const start = rows[0].cells[colIdx]?.start ?? 0;
      if (timeWindow === "day") return start < PEAK_FROM;
      if (timeWindow === "evening") return start >= PEAK_FROM;
      return true;
    });

  const endedColCount = windowColIndices.filter((colIdx) => {
    const start = rows[0].cells[colIdx]?.start;
    return rows.every((row) => {
      const c = row.cells.find((x) => x.start === start);
      return !c || c.past;
    });
  }).length;

  const visibleColIndices = windowColIndices.filter((colIdx) => {
    if (!hideEnded) return true;
    const start = rows[0].cells[colIdx]?.start;
    return rows.some((row) => {
      const c = row.cells.find((x) => x.start === start);
      return Boolean(c && !c.past);
    });
  });

  const openSlot = (unitId: string, start: number) => {
    setPicked({ unitId, start });
    setNotice(undefined);
    setFreeTab("book");
    setTab("details");
  };

  const closeDrawer = () => {
    setPicked(undefined);
    setNotice(undefined);
    setFreeTab("book");
    setTab("details");
  };

  const toggleFilter = (next: SlotFilter) => {
    setFilter((prev) => (prev === next ? "All" : next));
  };

  const statusPills: {
    key: SlotFilter;
    label: string;
    count?: number;
    dotClass?: string;
  }[] = [
    { key: "All", label: "All" },
    {
      key: "Free",
      label: "Free",
      count: freeCount,
      dotClass: "border border-admin-muted/45 bg-admin-surface",
    },
    {
      key: "Booked",
      label: "Booked",
      count: bookedCount,
      dotClass: "bg-stage",
    },
    {
      key: "Paying",
      label: "Paying",
      count: heldCount,
      dotClass: "bg-status-pending",
    },
    {
      key: "Blocked",
      label: "Blocked",
      count: blockedCount,
      dotClass: "bg-status-cancelled",
    },
  ];

  const kpiBtn =
    "flex w-full items-center justify-between text-left transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

  return (
    <div className="space-y-3">
      {/* Compact interactive summary KPI strip */}
      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
        <AdminCard
          className={cn(
            "!px-3.5 !py-2.5 transition",
            filter === "Free" && "ring-2 ring-status-paid",
          )}
        >
          <button
            type="button"
            aria-pressed={filter === "Free"}
            onClick={() => toggleFilter("Free")}
            className={kpiBtn}
          >
            <div>
              <p className="text-xs font-medium text-admin-muted">Free slots</p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <p className="tnum text-xl leading-tight font-semibold">
                  {freeCount}
                </p>
                <p className="text-[11px] text-admin-muted">Walk-in ready</p>
              </div>
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-status-paid-bg text-status-paid">
              <CheckCircle2 size={17} aria-hidden="true" />
            </span>
          </button>
        </AdminCard>

        <AdminCard
          className={cn(
            "!px-3.5 !py-2.5 transition",
            filter === "Booked" && "ring-2 ring-status-reserved",
          )}
        >
          <button
            type="button"
            aria-pressed={filter === "Booked"}
            onClick={() => toggleFilter("Booked")}
            className={kpiBtn}
          >
            <div>
              <p className="text-xs font-medium text-admin-muted">
                Live bookings
              </p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <p className="tnum text-xl leading-tight font-semibold">
                  {bookedCount}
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

        <AdminCard
          className={cn(
            "!px-3.5 !py-2.5 transition",
            filter === "HeldOrBlocked" && "ring-2 ring-status-pending",
          )}
        >
          <button
            type="button"
            aria-pressed={filter === "HeldOrBlocked"}
            onClick={() => toggleFilter("HeldOrBlocked")}
            className={kpiBtn}
          >
            <div>
              <p className="text-xs font-medium text-admin-muted">
                Held or blocked
              </p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <p className="tnum text-xl leading-tight font-semibold">
                  {heldCount + blockedCount}
                </p>
                <p className="text-[11px] text-admin-muted">
                  {heldCount} paying · {blockedCount} blocked
                </p>
              </div>
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-status-pending-bg text-status-pending">
              <Clock size={17} aria-hidden="true" />
            </span>
          </button>
        </AdminCard>

        <AdminCard className="flex items-center justify-between !px-3.5 !py-2.5">
          <div>
            <p className="text-xs font-medium text-admin-muted">Courts open</p>
            <div className="mt-0.5 flex items-baseline gap-2">
              <p className="tnum text-xl leading-tight font-semibold">
                {openCourts}
                <span className="text-sm font-normal text-admin-muted">
                  /{rows.length}
                </span>
              </p>
              <p className="text-[11px] text-admin-muted">{sportName} active</p>
            </div>
          </div>
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-admin-brand-soft text-admin-brand">
            <ShieldBan size={17} aria-hidden="true" />
          </span>
        </AdminCard>
      </div>

      {/* Unified schedule card */}
      <AdminCard lift={false} className="overflow-hidden !p-0">
        {/* Full-height sport tabs & booking status filter buttons */}
        <div className="flex flex-wrap items-stretch justify-between gap-2 border-b border-admin-line/70 px-3.5">
          <nav aria-label="Sport" className="flex min-w-0 items-stretch">
            <ul className="scroll-thin flex items-stretch gap-1 overflow-x-auto">
              {sportOptions.map((item) => {
                const Icon = sportIcons[item.key] ?? CircleDot;
                return (
                  <li key={item.key} className="flex items-stretch">
                    <Link
                      href={item.href}
                      aria-current={item.current ? "true" : undefined}
                      className={cn(
                        "flex items-center gap-1.5 border-b-2 px-3 py-3 text-xs font-semibold whitespace-nowrap transition-colors",
                        item.current
                          ? "border-admin-brand bg-admin-brand-soft/60 text-admin-ink"
                          : "border-transparent text-admin-muted hover:bg-admin-surface-2/60 hover:text-admin-ink",
                      )}
                    >
                      <Icon
                        size={15}
                        aria-hidden="true"
                        className={cn(
                          "shrink-0",
                          item.current
                            ? "text-admin-brand"
                            : "text-admin-muted",
                        )}
                      />
                      <span>{item.text}</span>
                    </Link>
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
            {statusPills.map((item) => {
              const active = filter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    item.key === "All"
                      ? setFilter("All")
                      : toggleFilter(item.key)
                  }
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition active:scale-[0.98]",
                    active
                      ? item.key === "All"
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

        {/* Date & time-of-day selector strip */}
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
                    {formatDay(date)}
                  </span>
                </p>
                {endedColCount > 0 && (
                  <button
                    type="button"
                    aria-pressed={hideEnded}
                    onClick={() => setHideEnded((v) => !v)}
                    className={cn(
                      "inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition",
                      hideEnded
                        ? "border-admin-brand bg-admin-brand-soft text-admin-ink"
                        : "border-admin-line bg-admin-surface text-admin-muted hover:text-admin-ink",
                    )}
                  >
                    <EyeOff size={12} aria-hidden="true" />
                    {hideEnded ? "Upcoming only" : `Hide ${endedColCount} past`}
                  </button>
                )}
                <div
                  role="group"
                  aria-label="Time of day"
                  className="flex items-center gap-1 rounded-lg bg-admin-surface-2 p-1"
                >
                  {timeWindows.map((item) => {
                    const active = timeWindow === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setTimeWindow(item.id)}
                        className={cn(
                          "rounded-md px-2.5 py-1 text-xs whitespace-nowrap transition",
                          active
                            ? "bg-admin-surface font-bold text-admin-ink shadow-xs"
                            : "font-medium text-admin-muted hover:text-admin-ink",
                        )}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </>
            }
            itemClassName="min-w-16 flex-col rounded-lg border border-admin-line bg-admin-surface py-1.5 leading-tight text-admin-ink hover:border-admin-brand data-on:border-transparent data-on:bg-transparent data-on:text-stage-foreground"
            pillClassName="rounded-lg bg-stage text-stage-foreground"
            items={dayOptions.map((item, index) => {
              const [weekday, dayNum, month] = formatDay(item.key)
                .replace(",", "")
                .split(" ");
              return {
                href: item.href,
                current: item.current,
                label: (
                  <>
                    <span
                      className={cn(
                        "text-[0.6875rem] font-bold uppercase group-data-on:text-stage-muted-foreground",
                        item.weekend
                          ? "text-status-pending"
                          : "text-admin-muted",
                      )}
                    >
                      {index === 0 ? "Today" : weekday}
                    </span>
                    <span className="font-heading text-lg font-extrabold">
                      {dayNum}
                    </span>
                    <span className="text-[0.6875rem]">{month}</span>
                    {item.weekend && <span className="sr-only">, weekend</span>}
                  </>
                ),
              };
            })}
          />
        </div>

        <div
          className="scroll-thin relative max-h-[75svh] overflow-auto"
          tabIndex={0}
          role="region"
          aria-label="Day schedule"
        >
          {visibleColIndices.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
              <p className="text-sm font-medium text-admin-ink">
                No slots left in this time filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTimeWindow("all");
                  setHideEnded(false);
                }}
                className="rounded-lg border border-admin-line bg-admin-surface px-3.5 py-1.5 text-xs font-semibold text-admin-ink hover:bg-admin-surface-2"
              >
                Show all slots
              </button>
            </div>
          ) : (
            <table className="w-full border-separate border-spacing-0 text-sm">
              <caption className="sr-only">
                Slots on {formatDay(date)} by court
              </caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="sticky top-0 left-0 z-20 border-r border-b border-admin-line bg-admin-surface px-3 py-2 text-left text-xs font-semibold text-admin-muted"
                  >
                    Court
                  </th>
                  {visibleColIndices.map((colIdx) => {
                    const item = rows[0].cells[colIdx];
                    const colHighlighted = hovered?.start === item.start;
                    return (
                      <th
                        key={item.start}
                        scope="col"
                        className={cn(
                          "tnum sticky top-0 z-10 border-b border-admin-line px-1.5 py-2 text-center text-xs font-semibold whitespace-nowrap transition-colors",
                          colHighlighted
                            ? "bg-admin-brand-soft text-admin-ink"
                            : "bg-admin-surface text-admin-muted",
                        )}
                      >
                        {formatTime(item.start)}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const rowHighlighted = hovered?.unitId === row.id;
                  return (
                    <tr key={row.id}>
                      <th
                        scope="row"
                        className={cn(
                          "sticky left-0 z-10 border-r border-b border-admin-line px-3 py-1.5 text-left text-xs font-semibold whitespace-nowrap transition-colors",
                          rowHighlighted
                            ? "bg-admin-brand-soft text-admin-ink"
                            : "bg-admin-surface",
                        )}
                      >
                        {row.name}
                      </th>
                      {visibleColIndices.map((colIdx, visIdx) => {
                        const isFullDay = row.cells.length === 1;
                        if (isFullDay && visIdx > 0) return null;
                        const colStart = rows[0].cells[colIdx]?.start;
                        const item = isFullDay
                          ? row.cells[0]
                          : row.cells.find((c) => c.start === colStart);
                        if (!item) {
                          return (
                            <td
                              key={colStart}
                              className="border-b border-admin-line/70 p-1"
                            />
                          );
                        }
                        const chosen =
                          picked?.unitId === row.id &&
                          picked.start === item.start;
                        const dimmed = !matchesFilter(item);

                        const markDot =
                          item.state === "free"
                            ? "border border-admin-muted/45 bg-admin-surface"
                            : item.state === "booked"
                              ? "bg-stage-foreground"
                              : item.state === "held"
                                ? "bg-status-pending animate-pulse motion-reduce:animate-none"
                                : item.state === "blocked"
                                  ? "bg-status-cancelled"
                                  : "";

                        return (
                          <td
                            key={item.start}
                            colSpan={isFullDay ? visibleColIndices.length : 1}
                            className="border-b border-admin-line/70 p-1"
                          >
                            <button
                              type="button"
                              aria-pressed={chosen}
                              onClick={() => openSlot(row.id, item.start)}
                              onMouseEnter={() =>
                                setHovered({
                                  unitId: row.id,
                                  start: item.start,
                                })
                              }
                              onMouseLeave={() => setHovered(null)}
                              onFocus={() =>
                                setHovered({
                                  unitId: row.id,
                                  start: item.start,
                                })
                              }
                              onBlur={() => setHovered(null)}
                              className={cn(
                                "flex h-10 w-full min-w-24 items-center rounded-md border px-2.5 text-left transition duration-200",
                                item.state === "free" &&
                                  "border-admin-line bg-admin-surface hover:border-admin-brand hover:bg-admin-surface-2/60 active:scale-[0.98]",
                                item.state === "booked" &&
                                  "border-l-[3px] border-stage border-l-stage bg-stage font-semibold text-stage-foreground hover:bg-stage/90 active:scale-[0.98]",
                                item.state === "held" &&
                                  "border-l-[3px] border-dashed border-status-pending/60 border-l-status-pending bg-status-pending-bg text-status-pending hover:brightness-95 active:scale-[0.98]",
                                item.state === "blocked" &&
                                  "border-l-[3px] border-dashed border-status-cancelled/60 border-l-status-cancelled bg-status-cancelled-bg text-status-cancelled hover:brightness-95 active:scale-[0.98]",
                                chosen && "ring-2 ring-ring",
                                // Past slots stay clickable to read details.
                                item.past && "opacity-50",
                                dimmed && "opacity-35",
                              )}
                            >
                              <span className="sr-only">
                                {row.name},{" "}
                                {isFullDay
                                  ? "Full day"
                                  : formatTime(item.start)}
                                ,{" "}
                              </span>
                              <span className="flex w-full items-center gap-1.5 text-xs font-semibold">
                                {markDot && (
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      "size-2 shrink-0 rounded-full",
                                      markDot,
                                    )}
                                  />
                                )}
                                <span className="truncate">
                                  {isFullDay
                                    ? `${labels[item.state]} · Full day`
                                    : labels[item.state]}
                                </span>
                              </span>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </AdminCard>

      {/* Slot drawer: details tab and payment tab. Past slots are read-only. */}
      <AdminDrawer
        open={Boolean(unit && cell)}
        onClose={closeDrawer}
        ariaLabel="Chosen slot"
        title={unit?.name ?? "Slot"}
        subtitle={
          unit && cell
            ? `${sportName} · ${formatDay(date)}, ${formatSlot(sport, cell.start, unit.cells.length === 1 ? 15 * 60 : slotMinutes(sport))}`
            : undefined
        }
        badge={
          cell ? (
            <div className="flex flex-wrap items-center gap-2">
              <StatusChip tone={statusTone[cell.state]}>
                {labels[cell.state]}
              </StatusChip>
              {cell.past && (
                <span className="text-xs font-semibold text-admin-muted">
                  Time has passed
                </span>
              )}
              <span className="tnum text-xs font-semibold text-admin-muted">
                Slot rate {formatBdt(cell.price)}
              </span>
            </div>
          ) : undefined
        }
      >
        {unit && cell && (
          <>
            <div
              role="tablist"
              aria-label="Slot information"
              className="mb-4 grid grid-cols-2 gap-1 rounded-lg bg-admin-surface-2 p-1"
            >
              {isFreeAction
                ? (
                    [
                      ["book", "Book"],
                      ["block", "Block"],
                    ] as const
                  ).map(([id, text]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      id={`slot-tab-${id}`}
                      aria-selected={freeTab === id}
                      aria-controls={`slot-panel-${id}`}
                      onClick={() => setFreeTab(id)}
                      className={cn(
                        "rounded-md px-3 py-1.5 text-xs font-semibold transition",
                        freeTab === id
                          ? "bg-admin-nav-active text-admin-nav-active-ink"
                          : "text-admin-muted hover:text-admin-ink",
                      )}
                    >
                      {text}
                    </button>
                  ))
                : (
                    [
                      ["details", "Slot details"],
                      ["payment", "Payment"],
                    ] as const
                  ).map(([id, text]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      id={`slot-tab-${id}`}
                      aria-selected={tab === id}
                      aria-controls={`slot-panel-${id}`}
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

            {isFreeAction && freeTab === "book" && (
              <div
                role="tabpanel"
                id="slot-panel-book"
                aria-labelledby="slot-tab-book"
                className="space-y-3"
              >
                <div className="rounded-lg border border-admin-line/70 bg-admin-surface-2/60 p-3.5">
                  <InfoRows
                    rows={[
                      ["Sport", sportName],
                      ["Ground", unit.name],
                      ["Date", formatDay(date)],
                      ["Time", formatSlot(sport, cell.start)],
                      ["Status", labels[cell.state]],
                      ["Slot rate", formatBdt(cell.price)],
                    ]}
                  />
                </div>
                <WalkInForm
                  key={`${unit.id}-${cell.start}`}
                  sport={sport}
                  slot={{ unitId: unit.id, date, start: cell.start }}
                  price={cell.price}
                  racketRate={racketRate}
                  onBooked={({ reference, total }) => {
                    setNotice(
                      `Booked ${reference}. Cash taken: ${formatBdt(total)}.`,
                    );
                    setTab("details");
                    setFreeTab("book");
                  }}
                />
              </div>
            )}

            {isFreeAction && freeTab === "block" && (
              <div
                role="tabpanel"
                id="slot-panel-block"
                aria-labelledby="slot-tab-block"
                className="space-y-3"
              >
                <div className="rounded-lg border border-admin-line/70 bg-admin-surface-2/60 p-3.5">
                  <InfoRows
                    rows={[
                      ["Sport", sportName],
                      ["Ground", unit.name],
                      ["Date", formatDay(date)],
                      ["Time", formatSlot(sport, cell.start)],
                      ["Status", labels[cell.state]],
                    ]}
                  />
                </div>
                <SlotBlockForm
                  sport={sport}
                  unitId={unit.id}
                  date={date}
                  start={cell.start}
                  onBlocked={(reason) => {
                    setNotice(`Blocked slot: ${reason}.`);
                    setTab("details");
                    setFreeTab("book");
                  }}
                />
              </div>
            )}

            {!isFreeAction && tab === "details" && (
              <div
                role="tabpanel"
                id="slot-panel-details"
                aria-labelledby="slot-tab-details"
                className="space-y-3"
              >
                {cell.past && (
                  <p className="rounded-lg border border-admin-line bg-admin-surface-2/60 p-3 text-sm text-admin-muted">
                    This time has passed. You can read the details, but it
                    cannot be booked or blocked.
                  </p>
                )}

                <div className="rounded-lg border border-admin-line/70 bg-admin-surface-2/60 p-3.5">
                  <InfoRows
                    rows={[
                      ["Sport", sportName],
                      ["Ground", unit.name],
                      ["Date", formatDay(date)],
                      ["Time", formatSlot(sport, cell.start)],
                      ["Status", labels[cell.state]],
                      ...(booking
                        ? ([
                            ["Customer", booking.name],
                            ["Mobile", booking.phone],
                            [
                              "Booked via",
                              booking.takenBy ? "Walk-in desk" : "Online",
                            ],
                          ] as [string, string][])
                        : []),
                      ...(booking?.rackets
                        ? ([["Rackets", String(booking.rackets)]] as [
                            string,
                            string,
                          ][])
                        : []),
                      ...(booking?.addOns.length
                        ? ([["Gear", booking.addOns.join(", ")]] as [
                            string,
                            string,
                          ][])
                        : []),
                      ...(cell.sample
                        ? ([["Customer", "No record (sample booking)"]] as [
                            string,
                            string,
                          ][])
                        : []),
                    ]}
                  />
                  {booking && <CopyRefBar reference={booking.reference} />}
                </div>

                {cell.state === "booked" && (
                  <div className="rounded-lg border border-admin-line/70 p-3.5">
                    <BallBoyPicker
                      key={`${unit.id}-${cell.start}-${assignedBoy ?? ""}`}
                      slot={{ unitId: unit.id, date, start: cell.start }}
                      options={ballBoys}
                      assignedId={assignedBoy}
                      disabled={cell.past}
                      onChanged={setNotice}
                    />
                  </div>
                )}

                {booking && moveDates && (
                  <BookingAdmin
                    key={booking.reference}
                    booking={booking}
                    dates={moveDates}
                    allowCancel={false}
                    onDone={(message, movedTo) => {
                      setNotice(message);
                      if (movedTo && movedTo.date === date) {
                        setPicked({
                          unitId: movedTo.unitId,
                          start: movedTo.start,
                        });
                      }
                    }}
                  />
                )}

                {cell.state === "held" && (
                  <div className="rounded-lg border border-status-pending/30 bg-status-pending-bg p-3 text-sm text-status-pending">
                    <p className="font-semibold">
                      {formatHoldRemaining(cell.holdExpiresAt, nowMs)}
                    </p>
                    <p className="mt-0.5 text-xs">
                      A customer is completing online payment. The slot releases
                      automatically if unpaid within 10 minutes.
                    </p>
                  </div>
                )}

                {cell.state === "held" && (
                  <div className="rounded-lg border border-admin-line/70 bg-admin-surface-2/60 p-3.5">
                    <InfoRows
                      rows={[
                        [
                          "Customer",
                          holdInfo?.customerName ??
                            "Online visitor (at checkout)",
                        ],
                        ...(holdInfo?.customerPhone
                          ? ([["Mobile", holdInfo.customerPhone]] as [
                              string,
                              string,
                            ][])
                          : []),
                        ...(holdInfo?.rescheduleOf
                          ? ([["Rescheduling", holdInfo.rescheduleOf]] as [
                              string,
                              string,
                            ][])
                          : []),
                      ]}
                    />
                  </div>
                )}

                {cell.state === "blocked" && (
                  <div className="space-y-3">
                    <div className="rounded-lg border border-status-cancelled/30 bg-status-cancelled-bg p-3 text-sm text-status-cancelled">
                      <p className="font-semibold">
                        Blocked: {blockInfo?.reason ?? cell.reason}
                      </p>
                      <p className="mt-0.5 text-xs">
                        This slot is off sale for both online and walk-in
                        bookings.
                      </p>
                    </div>
                    <div className="rounded-lg border border-admin-line/70 bg-admin-surface-2/60 p-3.5">
                      <InfoRows
                        rows={[
                          [
                            "Reason",
                            blockInfo?.reason ?? cell.reason ?? "Off sale",
                          ],
                          [
                            "Blocked by",
                            blockInfo?.byName
                              ? `${blockInfo.byName}${blockInfo.byRole ? ` (${blockInfo.byRole})` : ""}`
                              : "Admin",
                          ],
                          ...(blockInfo?.at
                            ? ([
                                ["Blocked at", dhakaStamp.format(blockInfo.at)],
                              ] as [string, string][])
                            : []),
                          ["Scope", blockInfo?.label ?? unit.name],
                          [
                            "Window",
                            `${formatDay(date)}, ${formatTime(blockInfo?.from ?? cell.start)} – ${formatTime(blockInfo?.to ?? cell.start + slotMinutes(sport))}`,
                          ],
                        ]}
                      />
                      {moveDates && cell.blockId && !cell.past && (
                        <UnblockSlotButton
                          blockId={cell.blockId}
                          onUnblocked={() => {
                            setNotice("Block removed. Slot is free again.");
                            setFreeTab("book");
                          }}
                        />
                      )}
                    </div>
                  </div>
                )}

                {cell.state === "free" && !cell.past && !notice && (
                  <WalkInForm
                    key={`${unit.id}-${cell.start}`}
                    sport={sport}
                    slot={{ unitId: unit.id, date, start: cell.start }}
                    price={cell.price}
                    racketRate={racketRate}
                    onBooked={({ reference, total }) =>
                      setNotice(
                        `Booked ${reference}. Cash taken: ${formatBdt(total)}.`,
                      )
                    }
                  />
                )}
              </div>
            )}

            {!isFreeAction && tab === "payment" && (
              <div
                role="tabpanel"
                id="slot-panel-payment"
                aria-labelledby="slot-tab-payment"
                className="rounded-lg border border-admin-line/70 bg-admin-surface-2/60 p-3.5"
              >
                {booking ? (
                  <InfoRows
                    rows={bookingPaymentRows(booking, racketRate, cell.price)}
                  />
                ) : cell.state === "held" ? (
                  <InfoRows
                    rows={[
                      ["Status", "Awaiting online payment"],
                      ["Slot rate", formatBdt(cell.price)],
                      [
                        "Quoted total",
                        formatBdt(holdInfo?.total ?? cell.price),
                      ],
                      ["Hold", formatHoldRemaining(cell.holdExpiresAt, nowMs)],
                    ]}
                  />
                ) : cell.state === "booked" ? (
                  <InfoRows
                    rows={[
                      ["Status", "Paid"],
                      ["Slot rate", formatBdt(cell.price)],
                      ["Details", "No payment record (sample booking)"],
                    ]}
                  />
                ) : cell.state === "blocked" ? (
                  <p className="text-sm text-admin-muted">
                    No payment. This slot is off sale.
                  </p>
                ) : (
                  <InfoRows
                    rows={[
                      ["Status", "Not booked"],
                      ["Slot rate", formatBdt(cell.price)],
                    ]}
                  />
                )}
              </div>
            )}
          </>
        )}
      </AdminDrawer>
    </div>
  );
}
