import { ArrowUp, ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { mainMenu, siteConfig } from "@/config/site";
import { sportPages } from "@/data/sports";

const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${siteConfig.name}, ${siteConfig.address}`,
)}`;

const heading =
  "mb-5 text-xs font-semibold tracking-[0.2em] text-electric-bright uppercase";
const link =
  "rounded-sm text-stage-muted-foreground underline-offset-4 hover:text-stage-foreground hover:underline";
const pill =
  "inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold";

export function SiteFooter() {
  return (
    <footer className="on-stage relative mt-auto border-t border-stage-foreground/10 bg-stage-deep text-stage-foreground">
      <div className="mx-auto w-full max-w-7xl px-4 pt-16 pb-8 sm:px-8 sm:pt-20">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
          <div>
            <Logo variant="full" onDark className="h-auto w-48" />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/book"
                className={`${pill} bg-electric text-electric-foreground hover:bg-electric-hover`}
              >
                Book online
              </Link>
              <a
                href={directions}
                target="_blank"
                rel="noopener noreferrer"
                className={`${pill} border border-stage-foreground/30 hover:bg-stage-foreground/10`}
              >
                Get directions
                <ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only">
                  (opens Google Maps in a new tab)
                </span>
              </a>
            </div>
          </div>

          <nav aria-label="Footer">
            <h2 className={heading}>Explore</h2>
            <ul className="space-y-3">
              {[
                { href: "/academy", label: "Academy and coaching" },
                ...mainMenu.flatMap((item) =>
                  item.href ? [{ href: item.href, label: item.label }] : [],
                ),
                { href: "/book", label: "Book online" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className={heading}>Sports</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-3 text-stage-muted-foreground">
              {sportPages.map((sport) => (
                <li key={sport.slug}>
                  <Link href={`/sports/${sport.slug}`} className={link}>
                    {sport.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className={heading}>Information</h2>
            <ul className="space-y-4 text-stage-muted-foreground">
              <li className="flex gap-3">
                <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0" />
                {siteConfig.address}
              </li>
              <li className="flex gap-3">
                <Clock aria-hidden="true" className="mt-1 size-4 shrink-0" />
                {siteConfig.hours}
              </li>
              <li className="flex gap-3">
                <Phone aria-hidden="true" className="mt-1 size-4 shrink-0" />
                <a href={`tel:${siteConfig.phone}`} className={link}>
                  {siteConfig.phoneDisplay}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Decorative wordmark, drawn to the exact width of the page. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 100"
          className="mt-16 block w-full fill-stage-foreground/10"
        >
          <text
            x="0"
            y="88"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
            className="font-heading text-[118px] font-extrabold"
          >
            ABG SPORTS CITY
          </text>
        </svg>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-stage-foreground/15 pt-6 text-sm text-stage-muted-foreground">
          <p>© {siteConfig.name}, Dhaka</p>
          <a href="#top" className={`${link} inline-flex items-center gap-2`}>
            Back to top
            <ArrowUp aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
