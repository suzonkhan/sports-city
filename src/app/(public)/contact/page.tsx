import type { Metadata } from "next";

import { PageHero } from "@/components/shared/page-hero";
import { Visit } from "@/features/home/visit";

export const metadata: Metadata = {
  title: "Visit and contact",
  description: "Address, opening hours and phone number.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Bashundhara, Dhaka"
        title="Visit us"
        summary="Find us in Block-N, or call for information. Court bookings are made online."
        image="/media/venue-night.webp"
        imageAlt="Floodlit football fields at night, seen from above"
      />
      <Visit />
    </>
  );
}
