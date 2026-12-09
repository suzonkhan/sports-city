import Link from "next/link";

import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/** Courts are booked and paid for on the website only. */
export function BookButton({
  sport,
  className,
}: {
  sport?: string;
  className?: string;
}) {
  return (
    <Button
      asChild
      size="lg"
      className={cn(
        "rounded-full bg-electric px-8 text-electric-foreground hover:bg-electric-hover",
        className,
      )}
    >
      <Link href={sport ? `/book?sport=${sport}` : "/book"}>Book online</Link>
    </Button>
  );
}

/** The phone is for information, never for booking. */
export function InfoCallButton({
  about,
  className,
}: {
  about?: string;
  className?: string;
}) {
  return (
    <Button
      asChild
      size="lg"
      className={cn(
        "rounded-full bg-stage-foreground px-8 text-stage hover:bg-stage-foreground/85",
        className,
      )}
    >
      <a
        href={`tel:${siteConfig.phone}`}
        aria-label={about ? `Call for information about ${about}` : undefined}
      >
        Call for information
      </a>
    </Button>
  );
}
