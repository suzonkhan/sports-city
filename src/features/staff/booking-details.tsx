import { formatDay, formatSlot } from "@/features/booking/rules";
import type { BookingView } from "@/features/staff/service";
import { formatBdt } from "@/lib/format";

export function BookingDetails({ booking }: { booking: BookingView }) {
  const rows = [
    ["Reference", booking.reference],
    ["Customer", booking.name],
    ["Mobile", booking.phone],
    ["Court", `${booking.sport}, ${booking.unit}`],
    [
      "When",
      `${formatDay(booking.date)}, ${formatSlot(booking.sportId, booking.start)}`,
    ],
    ...(booking.swimmers
      ? [
          [
            "Swimmers",
            [
              booking.swimmers.kids && `${booking.swimmers.kids} kids`,
              booking.swimmers.adults && `${booking.swimmers.adults} adults`,
              booking.swimmers.families &&
                `${booking.swimmers.families} family`,
            ]
              .filter(Boolean)
              .join(", "),
          ],
        ]
      : []),
    ...(booking.rackets ? [["Rackets", String(booking.rackets)]] : []),
    ...(booking.addOns.length ? [["Gear", booking.addOns.join(", ")]] : []),
    ["Paid", formatBdt(booking.total)],
    [
      "Booked",
      booking.takenBy ? `Walk-in, cash to ${booking.takenBy}` : "Online",
    ],
    ...(booking.moved ? [["Moved", "Once"]] : []),
    ...(booking.cancelled
      ? [
          [
            "Cancelled",
            `by ${booking.cancelled.by}: ${booking.cancelled.reason}`,
          ],
          ["Refund", formatBdt(booking.cancelled.refund)],
        ]
      : []),
  ];
  return (
    <dl className="space-y-2 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-right font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
