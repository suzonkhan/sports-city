import { BlurText } from "@/components/motion/blur-text";
import { BookButton } from "@/components/shared/actions";
import { siteConfig } from "@/config/site";

export function Visit() {
  return (
    <section
      id="visit"
      className="on-stage relative bg-stage py-24 text-stage-foreground sm:py-32"
    >
      <div className="reveal-up mx-auto w-full max-w-7xl px-4 text-center sm:px-8">
        <BlurText
          text="Book your court online"
          className="mx-auto max-w-3xl text-4xl font-extrabold uppercase sm:text-7xl"
        />
        <p className="mx-auto mt-6 max-w-prose text-stage-muted-foreground">
          Courts and fields are booked and paid for on this website. Call us for
          information.
        </p>
        <BookButton className="mt-8" />
        <a
          href={`tel:${siteConfig.phone}`}
          className="mx-auto mt-8 block w-fit rounded-sm font-heading text-3xl font-extrabold text-stage-foreground underline-offset-8 hover:underline sm:text-5xl"
        >
          {siteConfig.phoneDisplay}
        </a>
        <dl className="mt-12 grid gap-6 border-t border-stage-foreground/20 pt-8 sm:grid-cols-2">
          <div>
            <dt className="text-xs tracking-widest text-stage-muted-foreground uppercase">
              Address
            </dt>
            <dd className="mt-1 font-semibold">{siteConfig.address}</dd>
          </div>
          <div>
            <dt className="text-xs tracking-widest text-stage-muted-foreground uppercase">
              Hours
            </dt>
            <dd className="mt-1 font-semibold">{siteConfig.hours}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
