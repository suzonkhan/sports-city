import { ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";

import { BookButton } from "@/components/shared/actions";
import { PageHero } from "@/components/shared/page-hero";
import { siteConfig } from "@/config/site";
import { Visit } from "@/features/home/visit";

export const metadata: Metadata = {
  title: "Visit and contact",
  description:
    "Google Map, address, opening hours and phone number for ABG Sports City in Block-N, Bashundhara, Dhaka.",
};

const query = encodeURIComponent(`${siteConfig.name}, ${siteConfig.address}`);
const mapEmbedUrl = `https://maps.google.com/maps?q=${query}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;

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

      <section
        aria-labelledby="location-map-heading"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-8 sm:py-24"
      >
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
              Location &amp; directions
            </p>
            <h2
              id="location-map-heading"
              className="text-3xl font-extrabold uppercase sm:text-5xl"
            >
              Find us on the map
            </h2>
          </div>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 w-fit items-center gap-2 rounded-full border border-input bg-background px-6 text-sm font-semibold transition-colors hover:bg-secondary"
          >
            Open in Google Maps
            <ArrowUpRight className="size-4" aria-hidden="true" />
            <span className="sr-only"> (opens Google Maps in a new tab)</span>
          </a>
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-[1fr_1.45fr]">
          <div className="flex flex-col justify-between gap-6 rounded-2xl border bg-card p-6 shadow-xs sm:p-8">
            <div className="space-y-6">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  Main venue
                </span>
                <h3 className="mt-4 text-2xl font-extrabold uppercase">
                  {siteConfig.name}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Multi-sport complex with indoor and outdoor courts, Main zone
                  and South Zone pitches, pool &amp; wellness suite, and the
                  Anvir Cricket Stadium.
                </p>
              </div>

              <ul className="space-y-4 border-t pt-6 text-sm">
                <li className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                    <MapPin className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                      Address
                    </p>
                    <p className="mt-0.5 font-semibold">{siteConfig.address}</p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                    <Clock className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                      Opening hours
                    </p>
                    <p className="mt-0.5 font-semibold">{siteConfig.hours}</p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                    <Phone className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                      Information line
                    </p>
                    <p className="mt-0.5">
                      <a
                        href={`tel:${siteConfig.phone}`}
                        className="rounded-sm font-semibold underline-offset-4 hover:underline"
                      >
                        {siteConfig.phoneDisplay}
                      </a>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        For academy, membership and general enquiries. Courts
                        are booked online only.
                      </span>
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t pt-6">
              <BookButton />
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-input bg-background px-6 text-sm font-semibold transition-colors hover:bg-secondary"
              >
                Get directions
                <ArrowUpRight className="size-4" aria-hidden="true" />
                <span className="sr-only">
                  {" "}
                  (opens Google Maps in a new tab)
                </span>
              </a>
            </div>
          </div>

          <div className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-xs">
            <iframe
              title={`Google Map showing ${siteConfig.name}, ${siteConfig.address}`}
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="min-h-[340px] w-full flex-1 border-0 sm:min-h-[440px]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t px-5 py-3 text-xs text-muted-foreground">
              <span>{siteConfig.address}</span>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-foreground underline-offset-4 hover:underline"
              >
                View larger map
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <Visit />
    </>
  );
}
