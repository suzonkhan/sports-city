"use client";

import { ArrowUpRight, Clock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { AdminDrawer } from "@/features/admin/drawer";
import { StatusChip } from "@/features/admin/primitives";
import {
  STATUS_META,
  resolveUnitAtMinute,
} from "@/features/admin/venue-3d-helpers";
import type {
  Venue3DSnapshot,
  VenueUnitSchedule,
} from "@/features/admin/venue-data";
import { formatDay, formatSlot, formatTime } from "@/features/booking/rules";
import { BallBoyPicker } from "@/features/staff/ball-boy-picker";
import { BookingAdmin } from "@/features/staff/booking-admin";
import {
  SlotBlockForm,
  UnblockSlotButton,
} from "@/features/staff/slot-block-form";
import {
  CopyRefBar,
  InfoRows,
  bookingPaymentRows,
} from "@/features/staff/slot-info";
import { WalkInForm } from "@/features/staff/walk-in-form";
import { formatBdt } from "@/lib/format";
import { cn } from "@/lib/utils";

const labels = {
  free: "Free",
  booked: "Booked",
  held: "Paying",
  blocked: "Blocked",
} as const;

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

export function VenueCourtDrawer({
  unit,
  allUnits,
  selectedStart,
  onSelectStart,
  onSwitchUnit,
  onClose,
  snapshot,
  inspectMinutes,
  isLive,
  nowMs,
}: {
  unit?: VenueUnitSchedule;
  allUnits: VenueUnitSchedule[];
  selectedStart?: number;
  onSelectStart: (start: number) => void;
  onSwitchUnit: (unitId: string) => void;
  onClose: () => void;
  snapshot: Venue3DSnapshot;
  inspectMinutes: number;
  isLive: boolean;
  nowMs: number;
}) {
  const [freeTab, setFreeTab] = useState<"book" | "block">("book");
  const [tab, setTab] = useState<"details" | "payment">("details");
  const [notice, setNotice] = useState<string>();

  const activeCell = unit
    ? (unit.cells.find((c) => c.start === selectedStart) ?? unit.cells[0])
    : undefined;

  const currentStatus = unit
    ? resolveUnitAtMinute(unit, inspectMinutes, {
        isToday: snapshot.isToday,
        isLive,
        nowMs,
        bookings: snapshot.bookings,
        holds: snapshot.holds,
      })
    : undefined;

  const booking = activeCell?.reference
    ? snapshot.bookings[activeCell.reference]
    : undefined;
  const holdInfo = activeCell?.holdId
    ? snapshot.holds[activeCell.holdId]
    : undefined;
  const blockInfo = activeCell?.blockId
    ? snapshot.blocks[activeCell.blockId]
    : undefined;
  const poolBookings =
    unit?.sport === "swimming" && activeCell
      ? (unit.poolBookingsByStart?.[activeCell.start] ?? [])
      : [];
  const assignedBoy =
    unit && activeCell
      ? snapshot.assignments[`${unit.id}|${activeCell.start}`]
      : undefined;

  const isFreeAction = Boolean(
    activeCell &&
    activeCell.state === "free" &&
    !activeCell.past &&
    snapshot.canManage,
  );

  const basketballUnits =
    unit?.sport === "basketball"
      ? allUnits.filter((u) => u.sport === "basketball")
      : [];

  return (
    <AdminDrawer
      open={Boolean(unit)}
      onClose={() => {
        setNotice(undefined);
        onClose();
      }}
      title={unit ? unit.name : "Court"}
      subtitle={
        unit
          ? `${unit.sportName}${unit.area ? ` · ${unit.area}` : ""} · ${formatDay(snapshot.date)}`
          : undefined
      }
      badge={
        activeCell && (
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusChip tone={statusTone[activeCell.state]}>
              {labels[activeCell.state]}
            </StatusChip>
            {currentStatus &&
              (currentStatus.visual === "playing" ||
                currentStatus.visual === "ending") &&
              activeCell.start === currentStatus.cell?.start && (
                <StatusChip
                  tone={
                    currentStatus.visual === "ending" ? "pending" : "reserved"
                  }
                >
                  {currentStatus.visual === "ending"
                    ? `Ending in ${currentStatus.minutesLeft} min`
                    : "In play now"}
                </StatusChip>
              )}
          </div>
        )
      }
    >
      {unit && activeCell && (
        <div className="space-y-4">
          {/* Quick link to 2D schedule */}
          <div className="flex items-center justify-between gap-2 rounded-lg border border-admin-line/70 bg-admin-surface-2/60 px-3 py-2 text-xs">
            <span className="text-admin-muted">
              Slot length: {unit.slotMinutes} min
            </span>
            <Link
              href={`/admin/schedule?sport=${unit.sport}&date=${snapshot.date}`}
              className="inline-flex items-center gap-1 font-semibold text-admin-brand hover:underline"
            >
              Open in Schedule
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
          </div>

          {/* Basketball Full / Half A / Half B switcher */}
          {basketballUnits.length > 1 && (
            <div
              role="group"
              aria-label="Basketball floor configuration"
              className="grid grid-cols-3 gap-1 rounded-lg bg-admin-surface-2 p-1"
            >
              {basketballUnits.map((bUnit) => (
                <button
                  key={bUnit.id}
                  type="button"
                  aria-pressed={bUnit.id === unit.id}
                  onClick={() => {
                    setNotice(undefined);
                    onSwitchUnit(bUnit.id);
                  }}
                  className={cn(
                    "rounded-md px-2 py-1.5 text-xs font-semibold transition",
                    bUnit.id === unit.id
                      ? "bg-admin-nav-active text-admin-nav-active-ink"
                      : "text-admin-muted hover:text-admin-ink",
                  )}
                >
                  {bUnit.name}
                </button>
              ))}
            </div>
          )}

          {/* Chronological slot picker for this court */}
          <div>
            <p className="mb-1.5 text-xs font-semibold tracking-wider text-admin-muted uppercase">
              All slots on {formatDay(snapshot.date)}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {unit.cells.map((cell) => {
                const selected = cell.start === activeCell.start;
                const cellBooking = cell.reference
                  ? snapshot.bookings[cell.reference]
                  : undefined;
                const poolCount =
                  unit.sport === "swimming"
                    ? (unit.poolBookingsByStart?.[cell.start]?.length ?? 0)
                    : 0;
                const slotVisual =
                  cell.state === "blocked"
                    ? "blocked"
                    : cell.state === "held"
                      ? "paying"
                      : cell.state === "booked" || poolCount > 0
                        ? "booked"
                        : "free";
                const dot = STATUS_META[slotVisual].dotClass;

                return (
                  <button
                    key={cell.start}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setNotice(undefined);
                      setFreeTab("book");
                      setTab("details");
                      onSelectStart(cell.start);
                    }}
                    className={cn(
                      "flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-2 text-left text-xs transition",
                      selected
                        ? "border-admin-brand bg-admin-brand-soft ring-1 ring-admin-brand"
                        : "border-admin-line bg-admin-surface hover:bg-admin-surface-2",
                      cell.past && "opacity-65",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={cn("size-2 shrink-0 rounded-full", dot)}
                      />
                      <span className="truncate font-semibold text-admin-ink">
                        {formatTime(cell.start)}
                      </span>
                    </span>
                    <span className="tnum shrink-0 text-[11px] text-admin-muted">
                      {cell.state === "booked"
                        ? (cellBooking?.name.split(" ")[0] ??
                          (cell.sample ? "Sample" : "Booked"))
                        : poolCount > 0
                          ? `${poolCount} in`
                          : cell.state === "held"
                            ? "Paying"
                            : cell.state === "blocked"
                              ? "Blocked"
                              : formatBdt(cell.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Slot action / detail tabs */}
          <div
            role="tablist"
            aria-label="Slot actions"
            className="grid grid-cols-2 gap-1 rounded-lg bg-admin-surface-2 p-1"
          >
            {isFreeAction
              ? (
                  [
                    ["book", "Take walk-in"],
                    ["block", "Block slot"],
                  ] as const
                ).map(([id, text]) => (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={freeTab === id}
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
                    aria-selected={tab === id}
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
              className="rounded-lg border border-status-paid/35 bg-status-paid-bg p-2.5 text-sm font-medium text-status-paid"
            >
              {notice}
            </p>
          )}

          {/* Swimming pool shared bookings list */}
          {unit.sport === "swimming" && poolBookings.length > 0 && (
            <div className="space-y-2 rounded-lg border border-admin-line/70 bg-admin-surface-2/60 p-3">
              <p className="text-xs font-semibold text-admin-ink">
                Active pool passes in this hour ({poolBookings.length})
              </p>
              <ul className="space-y-1.5 text-xs">
                {poolBookings.map((pb) => (
                  <li
                    key={pb.reference}
                    className="flex items-center justify-between gap-2 rounded-md border border-admin-line/60 bg-admin-surface px-2.5 py-1.5"
                  >
                    <div>
                      <span className="font-semibold text-admin-ink">
                        {pb.name}
                      </span>
                      <span className="ml-1.5 text-admin-muted">
                        · {pb.reference}
                      </span>
                    </div>
                    <span className="tnum font-medium text-admin-ink">
                      {formatBdt(pb.total)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {isFreeAction && freeTab === "book" && (
            <div className="space-y-3">
              <div className="rounded-lg border border-admin-line/70 bg-admin-surface-2/60 p-3.5">
                <InfoRows
                  rows={[
                    ["Sport", unit.sportName],
                    ["Ground", unit.name],
                    ["Time", formatSlot(unit.sport, activeCell.start)],
                    ["Slot rate", formatBdt(activeCell.price)],
                  ]}
                />
              </div>
              <WalkInForm
                key={`${unit.id}-${activeCell.start}`}
                sport={unit.sport}
                slot={{
                  unitId: unit.id,
                  date: snapshot.date,
                  start: activeCell.start,
                }}
                price={activeCell.price}
                racketRate={snapshot.racketRate}
                onBooked={({ reference, total }) => {
                  setNotice(
                    `Booked ${reference}. Cash taken: ${formatBdt(total)}.`,
                  );
                }}
              />
            </div>
          )}

          {isFreeAction && freeTab === "block" && (
            <div className="space-y-3">
              <div className="rounded-lg border border-admin-line/70 bg-admin-surface-2/60 p-3.5">
                <InfoRows
                  rows={[
                    ["Sport", unit.sportName],
                    ["Ground", unit.name],
                    ["Time", formatSlot(unit.sport, activeCell.start)],
                  ]}
                />
              </div>
              <SlotBlockForm
                sport={unit.sport}
                unitId={unit.id}
                date={snapshot.date}
                start={activeCell.start}
                onBlocked={(reason) => {
                  setNotice(`Blocked slot: ${reason}.`);
                }}
              />
            </div>
          )}

          {!isFreeAction && tab === "details" && (
            <div className="space-y-3">
              {activeCell.past && (
                <p className="rounded-lg border border-admin-line bg-admin-surface-2/60 p-3 text-sm text-admin-muted">
                  This time has passed. You can read the details, but it cannot
                  be booked or blocked.
                </p>
              )}

              <div className="rounded-lg border border-admin-line/70 bg-admin-surface-2/60 p-3.5">
                <InfoRows
                  rows={[
                    ["Sport", unit.sportName],
                    ["Ground", unit.name],
                    ["Time", formatSlot(unit.sport, activeCell.start)],
                    ["Status", labels[activeCell.state]],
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
                    ...(activeCell.sample
                      ? ([["Customer", "No record (sample booking)"]] as [
                          string,
                          string,
                        ][])
                      : []),
                  ]}
                />
                {booking && <CopyRefBar reference={booking.reference} />}
              </div>

              {activeCell.state === "booked" && (
                <div className="rounded-lg border border-admin-line/70 p-3.5">
                  <BallBoyPicker
                    key={`${unit.id}-${activeCell.start}-${assignedBoy ?? ""}`}
                    slot={{
                      unitId: unit.id,
                      date: snapshot.date,
                      start: activeCell.start,
                    }}
                    options={snapshot.ballBoys}
                    assignedId={assignedBoy}
                    disabled={activeCell.past}
                    onChanged={setNotice}
                  />
                </div>
              )}

              {booking && snapshot.canManage && (
                <BookingAdmin
                  key={booking.reference}
                  booking={booking}
                  dates={snapshot.dates}
                  allowCancel={false}
                  onDone={(message, movedTo) => {
                    setNotice(message);
                    if (movedTo && movedTo.date === snapshot.date) {
                      onSwitchUnit(movedTo.unitId);
                      onSelectStart(movedTo.start);
                    }
                  }}
                />
              )}

              {activeCell.state === "held" && (
                <>
                  <div className="rounded-lg border border-status-pending/30 bg-status-pending-bg p-3 text-sm text-status-pending">
                    <p className="flex items-center gap-1.5 font-semibold">
                      <Clock size={14} aria-hidden="true" />
                      {formatHoldRemaining(activeCell.holdExpiresAt, nowMs)}
                    </p>
                    <p className="mt-0.5 text-xs">
                      A customer is completing online payment. The slot releases
                      automatically if unpaid within 10 minutes.
                    </p>
                  </div>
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
                </>
              )}

              {activeCell.state === "blocked" && (
                <div className="space-y-3">
                  <div className="rounded-lg border border-status-cancelled/30 bg-status-cancelled-bg p-3 text-sm text-status-cancelled">
                    <p className="font-semibold">
                      Blocked: {blockInfo?.reason ?? activeCell.reason}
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
                          blockInfo?.reason ?? activeCell.reason ?? "Off sale",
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
                      ]}
                    />
                    {snapshot.canManage &&
                      activeCell.blockId &&
                      !activeCell.past && (
                        <UnblockSlotButton
                          blockId={activeCell.blockId}
                          onUnblocked={() => {
                            setNotice("Block removed. Slot is free again.");
                          }}
                        />
                      )}
                  </div>
                </div>
              )}

              {activeCell.state === "free" && !activeCell.past && !notice && (
                <WalkInForm
                  key={`${unit.id}-${activeCell.start}`}
                  sport={unit.sport}
                  slot={{
                    unitId: unit.id,
                    date: snapshot.date,
                    start: activeCell.start,
                  }}
                  price={activeCell.price}
                  racketRate={snapshot.racketRate}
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
            <div className="rounded-lg border border-admin-line/70 bg-admin-surface-2/60 p-3.5">
              {booking ? (
                <InfoRows
                  rows={bookingPaymentRows(
                    booking,
                    snapshot.racketRate,
                    activeCell.price,
                  )}
                />
              ) : activeCell.state === "held" ? (
                <InfoRows
                  rows={[
                    ["Status", "Awaiting online payment"],
                    ["Slot rate", formatBdt(activeCell.price)],
                    [
                      "Quoted total",
                      formatBdt(holdInfo?.total ?? activeCell.price),
                    ],
                    [
                      "Hold",
                      formatHoldRemaining(activeCell.holdExpiresAt, nowMs),
                    ],
                  ]}
                />
              ) : activeCell.state === "booked" ? (
                <InfoRows
                  rows={[
                    ["Status", "Paid"],
                    ["Slot rate", formatBdt(activeCell.price)],
                    ["Details", "No payment record (sample booking)"],
                  ]}
                />
              ) : activeCell.state === "blocked" ? (
                <p className="text-sm text-admin-muted">
                  No payment. This slot is off sale.
                </p>
              ) : (
                <InfoRows
                  rows={[
                    ["Status", "Not booked"],
                    ["Slot rate", formatBdt(activeCell.price)],
                  ]}
                />
              )}
            </div>
          )}
        </div>
      )}
    </AdminDrawer>
  );
}
