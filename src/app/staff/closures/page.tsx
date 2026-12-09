import type { Metadata } from "next";
import { Suspense } from "react";

import { bookingStore } from "@/data/booking-store";
import { bookableSports, units } from "@/data/units";
import { formatDay, formatTime, venueClock } from "@/features/booking/rules";
import { ActionButton } from "@/features/staff/action-button";
import { removeBlock, setUnitOpen } from "@/features/staff/admin-actions";
import { BlockForm } from "@/features/staff/block-form";
import { requireAdmin } from "@/features/staff/session";
import { panel } from "@/features/staff/ui";

export const metadata: Metadata = { title: "Closures" };

async function Closures() {
  await requireAdmin();
  const today = venueClock(new Date()).date;
  const { blocks, closedUnits } = bookingStore.venue;
  const ahead = blocks
    .filter((block) => block.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || a.from - b.from);

  return (
    <div className="space-y-6">
      <section aria-labelledby="blocking" className={panel}>
        <h2 id="blocking" className="mb-3 text-lg font-bold">
          Block a time
        </h2>
        <BlockForm today={today} />
      </section>

      <section aria-labelledby="blocked" className={panel}>
        <h2 id="blocked" className="mb-3 text-lg font-bold">
          Blocked times
        </h2>
        {ahead.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing is blocked.</p>
        ) : (
          <ul className="divide-y">
            {ahead.map((block) => {
              const when = `${formatDay(block.date)}, ${formatTime(block.from)} to ${formatTime(block.to)}`;
              return (
                <li
                  key={block.id}
                  className="flex items-center justify-between gap-3 py-2"
                >
                  <p className="text-sm">
                    <strong>{block.label}</strong>
                    <span className="block text-muted-foreground">
                      {when}. {block.reason}
                    </span>
                  </p>
                  <ActionButton
                    action={removeBlock}
                    input={{ id: block.id }}
                    label={`Remove block on ${block.label}, ${when}`}
                  >
                    Remove
                  </ActionButton>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="courts" className={panel}>
        <h2 id="courts" className="mb-1 text-lg font-bold">
          Courts and fields
        </h2>
        <p className="mb-3 text-sm text-muted-foreground">
          A closed court is not sold until you reopen it.
        </p>
        {bookableSports.map((sport) => {
          const courts = units.filter((unit) => unit.sport === sport.id);
          const closed = courts.filter((unit) => closedUnits.has(unit.id));
          return (
            <details key={sport.id} className="border-t py-2">
              <summary className="cursor-pointer font-semibold">
                {sport.name}: {courts.length - closed.length} of {courts.length}{" "}
                open
              </summary>
              <ul className="mt-2 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
                {courts.map((unit) => {
                  const shut = closedUnits.has(unit.id);
                  return (
                    <li
                      key={unit.id}
                      className="flex items-center justify-between gap-3 py-1"
                    >
                      <span className="text-sm">
                        {unit.name}
                        {shut && <strong> (closed)</strong>}
                      </span>
                      <ActionButton
                        action={setUnitOpen}
                        input={{ unitId: unit.id, open: shut }}
                        label={`${shut ? "Reopen" : "Close"} ${sport.name}, ${unit.name}`}
                      >
                        {shut ? "Reopen" : "Close"}
                      </ActionButton>
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </section>
    </div>
  );
}

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="mb-4 text-2xl font-bold">Closures</h1>
      <Suspense fallback={<p role="status">Loading…</p>}>
        <Closures />
      </Suspense>
    </div>
  );
}
