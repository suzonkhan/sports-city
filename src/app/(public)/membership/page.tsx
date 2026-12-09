import type { Metadata } from "next";

import { InfoCallButton } from "@/components/shared/actions";
import { PageHero } from "@/components/shared/page-hero";
import { PriceTable } from "@/components/shared/price-table";
import { membership, swimmingWalkIn } from "@/data/sports";

export const metadata: Metadata = {
  title: "Membership",
  description: "Pool, sauna, steam room and jacuzzi membership.",
};

export default function MembershipPage() {
  return (
    <>
      <PageHero
        eyebrow="Pool and wellness"
        title="Membership"
        summary="One membership covers the pool, sauna, steam room and jacuzzis. Call us to join."
        image="/media/pool.webp"
        imageAlt="The indoor swimming pool"
      >
        <InfoCallButton />
      </PageHero>
      <section className="mx-auto grid w-full max-w-7xl items-start gap-4 px-4 py-16 sm:px-8 lg:grid-cols-2">
        <PriceTable table={membership} />
        <PriceTable table={swimmingWalkIn} />
      </section>
    </>
  );
}
