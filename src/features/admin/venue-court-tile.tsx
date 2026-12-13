"use client";

import { CourtSurfaceSvg } from "@/features/admin/venue-court-svg";
import {
  STATUS_META,
  shortUnitLabel,
  type ResolvedCourtStatus,
} from "@/features/admin/venue-3d-helpers";
import type { VenueUnitSchedule } from "@/features/admin/venue-data";
import { cn } from "@/lib/utils";

export function VenueCourtTile({
  unit,
  resolved,
  sizeClass,
  dimmed,
  selected,
  onSelect,
}: {
  unit: VenueUnitSchedule;
  resolved: ResolvedCourtStatus;
  sizeClass: string;
  dimmed?: boolean;
  selected?: boolean;
  onSelect: () => void;
}) {
  const meta = STATUS_META[resolved.visual];
  const isActive =
    resolved.visual === "playing" || resolved.visual === "ending";
  const short = shortUnitLabel(unit);

  const ariaDetails = [
    unit.name,
    meta.label,
    resolved.booking?.name,
    resolved.hold?.customerName,
    resolved.poolBookings?.length
      ? `${resolved.poolBookings.length} booking${resolved.poolBookings.length > 1 ? "s" : ""}`
      : undefined,
    resolved.subCaption,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-lg border p-1.5 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-bright active:scale-[0.98]",
        sizeClass,
        meta.tileClass,
        resolved.visual === "ending" && "animate-pulse",
        dimmed && "opacity-25",
        selected &&
          "ring-2 ring-electric-bright ring-offset-2 ring-offset-stage-deep",
      )}
    >
      <span className="sr-only">{ariaDetails}</span>
      {/* Vector court markings behind the label */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1 flex items-center justify-center opacity-55 transition-opacity group-hover:opacity-80"
      >
        <CourtSurfaceSvg
          sport={unit.sport}
          area={unit.area}
          active={isActive}
        />
      </div>

      {/* Top row: court short label + live indicator */}
      <div
        aria-hidden="true"
        className="relative z-10 flex items-center justify-between gap-1"
      >
        <span className="truncate rounded bg-stage-deep/45 px-1.5 py-0.5 text-[10px] leading-none font-bold tracking-tight text-venue-ink backdrop-blur-[2px]">
          {short}
        </span>
        {resolved.visual === "ending" && (
          <span className="size-2 shrink-0 rounded-full bg-venue-ink" />
        )}
      </div>

      {/* Bottom row: status / customer + subCaption */}
      <div
        aria-hidden="true"
        className="relative z-10 mt-auto flex flex-col gap-0.5"
      >
        <span className="truncate text-[11px] leading-tight font-semibold drop-shadow-xs">
          {resolved.caption}
        </span>
        {resolved.subCaption && (
          <span className="truncate rounded bg-stage-deep/55 px-1 py-0.5 text-[9px] leading-none font-medium text-venue-ink/95">
            {resolved.subCaption}
          </span>
        )}
      </div>
    </button>
  );
}

/**
 * Basketball Arena combines Full Court, Half A, and Half B onto one physical
 * court footprint so half-court splits are visible at a glance.
 */
export function BasketballArenaTile({
  fullStatus,
  halfAStatus,
  halfBStatus,
  dimmed,
  selected,
  onSelect,
}: {
  fullStatus: ResolvedCourtStatus;
  halfAStatus: ResolvedCourtStatus;
  halfBStatus: ResolvedCourtStatus;
  dimmed?: boolean;
  selected?: boolean;
  onSelect: () => void;
}) {
  const split =
    halfAStatus.visual !== halfBStatus.visual ||
    halfAStatus.booking?.unitId === "basketball-half-a" ||
    halfBStatus.booking?.unitId === "basketball-half-b";

  const primaryMeta = STATUS_META[fullStatus.visual];
  const halfAMeta = STATUS_META[halfAStatus.visual];
  const halfBMeta = STATUS_META[halfBStatus.visual];

  const ariaDetails = split
    ? `Basketball Arena, Half A ${halfAMeta.label}${halfAStatus.booking ? ` (${halfAStatus.booking.name})` : ""}, Half B ${halfBMeta.label}${halfBStatus.booking ? ` (${halfBStatus.booking.name})` : ""}`
    : `Basketball Arena, ${primaryMeta.label}${fullStatus.booking ? `, ${fullStatus.booking.name}` : ""}`;

  const isActive =
    fullStatus.visual === "playing" ||
    fullStatus.visual === "ending" ||
    halfAStatus.visual === "playing" ||
    halfBStatus.visual === "playing";

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "group relative flex h-28 w-full flex-col justify-between overflow-hidden rounded-lg border border-venue-ink/25 p-2 text-left text-venue-ink shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-bright active:scale-[0.98]",
        !split && primaryMeta.tileClass,
        dimmed && "opacity-25",
        selected &&
          "ring-2 ring-electric-bright ring-offset-2 ring-offset-stage-deep",
      )}
    >
      <span className="sr-only">{ariaDetails}</span>
      {split && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid grid-cols-2"
        >
          <div
            className={cn(
              "h-full border-r border-venue-ink/35",
              halfAMeta.tileClass,
            )}
          />
          <div className={cn("h-full", halfBMeta.tileClass)} />
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1.5 flex items-center justify-center opacity-60 transition-opacity group-hover:opacity-85"
      >
        <CourtSurfaceSvg sport="basketball" active={isActive} />
      </div>

      <div
        aria-hidden="true"
        className="relative z-10 flex items-center justify-between gap-2"
      >
        <span className="rounded bg-stage-deep/50 px-1.5 py-0.5 text-[10px] leading-none font-bold text-venue-ink">
          Arena · Full / Half A &amp; B
        </span>
      </div>

      {split ? (
        <div
          aria-hidden="true"
          className="relative z-10 mt-auto grid grid-cols-2 gap-2 text-[11px] leading-tight font-semibold"
        >
          <div className="truncate">
            <span className="block text-[9px] font-medium opacity-85">
              Half A
            </span>
            {halfAStatus.caption}
          </div>
          <div className="truncate text-right">
            <span className="block text-[9px] font-medium opacity-85">
              Half B
            </span>
            {halfBStatus.caption}
          </div>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="relative z-10 mt-auto flex items-end justify-between gap-2"
        >
          <span className="truncate text-xs font-semibold">
            {fullStatus.caption}
          </span>
          {fullStatus.subCaption && (
            <span className="rounded bg-stage-deep/55 px-1.5 py-0.5 text-[10px] font-medium text-venue-ink">
              {fullStatus.subCaption}
            </span>
          )}
        </div>
      )}
    </button>
  );
}
