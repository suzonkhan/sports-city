import { stadiumSlots, type Match } from "@/data/stadium";
import { formatDay, formatTime } from "@/features/booking/rules";
import type { Installment } from "@/features/stadium/policy";
import { formatBdt } from "@/lib/format";

const slotName = (id: string) => stadiumSlots.find((s) => s.id === id)!;

export function matchLabel(match: Match) {
  const slot = slotName(match.slotId);
  return `${formatDay(match.date)}, ${slot.name} ${formatTime(slot.start)} to ${formatTime(slot.end)}`;
}

const when = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const statusText = { paid: "Paid", due: "Due now", upcoming: "Upcoming" };

/** The payment schedule: what to pay, by when, and what is done. */
export function ScheduleTable({
  items,
  createdAt,
}: {
  items: Installment[];
  createdAt: number;
}) {
  return (
    <table className="w-full text-left text-sm">
      <caption className="sr-only">Payment schedule</caption>
      <thead>
        <tr className="border-b text-muted-foreground">
          <th scope="col" className="py-2 pr-3 font-semibold">
            Payment
          </th>
          <th scope="col" className="py-2 pr-3 font-semibold">
            Amount
          </th>
          <th scope="col" className="py-2 pr-3 font-semibold">
            Pay by
          </th>
          <th scope="col" className="py-2 font-semibold">
            Status
          </th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.index} className="border-b last:border-0">
            <th scope="row" className="py-2 pr-3 font-medium">
              {item.label}
            </th>
            <td className="py-2 pr-3">{formatBdt(item.amount)}</td>
            <td className="py-2 pr-3">
              {item.dueAt <= createdAt ? "At booking" : when.format(item.dueAt)}
            </td>
            <td className="py-2">{statusText[item.status]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
