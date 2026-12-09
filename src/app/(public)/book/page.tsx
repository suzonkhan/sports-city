import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHero } from "@/components/shared/page-hero";
import {
  BookingBoard,
  type BoardQuery,
} from "@/features/booking/booking-board";

export const metadata: Metadata = {
  title: "Book online",
  description: "Choose a court or field and a time.",
};

async function Board({ searchParams }: { searchParams: Promise<BoardQuery> }) {
  return <BookingBoard query={await searchParams} />;
}

export default function BookPage({ searchParams }: PageProps<"/book">) {
  return (
    <Suspense
      fallback={
        <PageHero
          compact
          eyebrow="Online booking, demo"
          title="Book online"
          summary="Loading the slots…"
        />
      }
    >
      <Board searchParams={searchParams} />
    </Suspense>
  );
}
