import { LivePrice } from "@/components/shared/live-price";
import { sportFacts } from "@/data/venue";
import { Hero } from "@/features/home/hero";
import { Programmes } from "@/features/home/programmes";
import { SportsShowcase } from "@/features/home/sports-showcase";
import { VenueNumbers } from "@/features/home/venue-numbers";
import { Visit } from "@/features/home/visit";

const prices = Object.fromEntries(
  sportFacts
    .filter((sport) => sport.rates)
    .map((sport) => [
      sport.id,
      <span key={sport.id}>
        {sport.price.startsWith("From") && "From "}
        <LivePrice paths={sport.rates!} />
      </span>,
    ]),
);

export default function HomePage() {
  return (
    <>
      <Hero />
      {/* Slides over the pinned hero. */}
      <div className="relative z-10">
        <SportsShowcase prices={prices} />
        <VenueNumbers />
        <Programmes />
        <Visit />
      </div>
    </>
  );
}
