"use client";

import { useState } from "react";

import type { BookableSportId } from "@/data/units";
import { formatDay, formatSlot, formatTime } from "@/features/booking/rules";
import { BookingAdmin } from "@/features/staff/booking-admin";
import { BookingDetails } from "@/features/staff/booking-details";
import type { BookingView, daySchedule } from "@/features/staff/service";
import { WalkInForm } from "@/features/staff/walk-in-form";
import { formatBdt } from "@/lib/format";
import { cn } from "@/lib/utils";

type Rows = ReturnType<typeof daySchedule>;

const labels = {
  free: "Free",
  held: "Paying",
  sample: "Taken",
  ended: "Ended",
  blocked: "Blocked",
  closed: "Closed",
};

/** Courts down the side, times across, and the chosen slot beside them. */
export function ScheduleGrid({
  sport,
  date,
  rows,
  bookings,
  racketRate,
  moveDates,
}: {
  sport: BookableSportId;
  date: string;
  rows: Rows;
  bookings: Record<string, BookingView>;
  racketRate: number;
  /** Given to admins only, who may move and cancel. */
  moveDates?: string[];
}) {
  const [picked, setPicked] = useState<{ unitId: string; start: number }>();
  const [notice, setNotice] = useState<string>();

  const unit = rows.find((row) => row.id === picked?.unitId);
  const cell = unit?.cells.find((item) => item.start === picked?.start);
  const booking = cell?.reference ? bookings[cell.reference] : undefined;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div
        className="relative max-h-[75svh] overflow-auto rounded-xl border bg-card"
        tabIndex={0}
        role="region"
        aria-label="Day schedule"
      >
        <table className="w-full border-separate border-spacing-0 text-sm">
          <caption className="sr-only">
            Slots on {formatDay(date)} by court
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="sticky top-0 left-0 z-20 border-r border-b bg-card p-2 text-left"
              >
                Court
              </th>
              {rows[0].cells.map((item) => (
                <th
                  key={item.start}
                  scope="col"
                  className="sticky top-0 z-10 border-b bg-card p-2 whitespace-nowrap"
                >
                  {formatTime(item.start)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <th
                  scope="row"
                  className="sticky left-0 z-10 border-r border-b bg-card p-2 text-left whitespace-nowrap"
                >
                  {row.name}
                </th>
                {row.cells.map((item) => {
                  const held = item.reference
                    ? bookings[item.reference]
                    : undefined;
                  const chosen =
                    picked?.unitId === row.id && picked.start === item.start;
                  const inert = ["sample", "ended", "closed"].includes(
                    item.state,
                  );
                  return (
                    <td key={item.start} className="border-b p-1">
                      <button
                        type="button"
                        disabled={inert}
                        aria-pressed={chosen}
                        onClick={() => {
                          setPicked({ unitId: row.id, start: item.start });
                          setNotice(undefined);
                        }}
                        className={cn(
                          "h-10 w-full min-w-24 rounded-md border px-2",
                          item.state === "free" && "hover:border-ring",
                          held &&
                            (held.takenBy
                              ? "border-foreground bg-muted font-semibold"
                              : "border-electric bg-electric font-semibold text-electric-foreground"),
                          (item.state === "held" || item.state === "blocked") &&
                            "border-dashed",
                          inert && "border-transparent text-muted-foreground",
                          chosen && "ring-2 ring-ring",
                        )}
                      >
                        <span className="sr-only">
                          {row.name}, {formatTime(item.start)},{" "}
                        </span>
                        <span className="block max-w-28 truncate">
                          {item.state === "booked"
                            ? `${held?.takenBy ? "Walk-in" : "Online"}: ${held?.name}`
                            : labels[item.state]}
                        </span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <aside aria-label="Chosen slot" className="rounded-xl border bg-card p-4">
        {notice && (
          <p role="status" className="mb-3 rounded-lg border border-dashed p-3">
            {notice}
          </p>
        )}
        {unit && cell ? (
          <>
            <h2 className="font-bold">{unit.name}</h2>
            <p className="mb-3 text-sm text-muted-foreground">
              {formatDay(date)}, {formatSlot(sport, cell.start)}
            </p>
            {booking && <BookingDetails booking={booking} />}
            {booking && moveDates && (
              <BookingAdmin
                key={booking.reference}
                booking={booking}
                dates={moveDates}
                onDone={setNotice}
              />
            )}
            {cell.state === "blocked" && (
              <p className="text-sm">Blocked: {cell.reason}</p>
            )}
            {cell.state === "held" && (
              <p className="text-sm">
                A customer is paying online. It frees up within 10 minutes if
                they do not finish.
              </p>
            )}
            {cell.state === "free" && (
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
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Choose a free slot to book a walk-in, or a booking to see it.
          </p>
        )}
      </aside>
    </div>
  );
}
