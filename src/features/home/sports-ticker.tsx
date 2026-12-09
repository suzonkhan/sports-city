import { enquiryOnlySports } from "@/config/sports";
import { sportFacts } from "@/data/venue";
import { cn } from "@/lib/utils";

const names = [
  ...sportFacts.map((sport) => ({ name: sport.name, enquire: false })),
  ...enquiryOnlySports.map((name) => ({ name, enquire: true })),
];

/** The second copy only fills the gap while the first scrolls away. */
function Names({ copy = false }: { copy?: boolean }) {
  return (
    <ul
      aria-hidden={copy || undefined}
      aria-label={copy ? undefined : "Sports at the venue"}
      className={cn(
        "flex shrink-0 items-center motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-2",
        copy && "motion-reduce:hidden",
      )}
    >
      {names.map(({ name, enquire }) => (
        <li
          key={name}
          className="flex items-center gap-8 pr-8 sm:gap-14 sm:pr-14"
        >
          <span className="font-heading text-2xl font-extrabold tracking-tight whitespace-nowrap text-stage-foreground/80 uppercase sm:text-4xl">
            {name}
            {enquire && (
              <span className="ml-2 align-top text-[0.65rem] font-semibold tracking-widest text-electric-bright">
                Enquire
              </span>
            )}
          </span>
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-electric-bright"
          />
        </li>
      ))}
    </ul>
  );
}

export function SportsTicker({ paused }: { paused: boolean }) {
  return (
    <div className="relative border-t border-stage-foreground/15 py-5">
      <p className="mb-3 text-center text-sm font-semibold">Played here</p>
      <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] motion-reduce:[mask-image:none]">
        <div
          className="ticker-track flex w-max motion-reduce:w-full motion-reduce:animate-none"
          style={paused ? { animationPlayState: "paused" } : undefined}
        >
          <Names />
          <Names copy />
        </div>
      </div>
    </div>
  );
}
