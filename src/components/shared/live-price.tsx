import { io } from "next/cache";
import { Suspense } from "react";

import { bookingStore } from "@/data/booking-store";
import { rateAt, type RatePath } from "@/data/rates";
import { formatBdt } from "@/lib/format";

async function Current({ paths }: { paths: RatePath[] }) {
  // The admin can change prices, so never fix one at build time.
  await io();
  const { rates } = bookingStore.venue;
  return formatBdt(Math.min(...paths.map((path) => rateAt(rates, path))));
}

/** The price set now; the lowest, when more than one is given. */
export function LivePrice({ paths }: { paths: RatePath[] }) {
  return (
    <Suspense fallback="…">
      <Current paths={paths} />
    </Suspense>
  );
}
