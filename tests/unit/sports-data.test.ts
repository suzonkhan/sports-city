import { describe, expect, it } from "vitest";

import { mainMenu } from "@/config/site";
import { defaultRates, rateAt } from "@/data/rates";
import { sportPages } from "@/data/sports";
import { sportFacts } from "@/data/venue";
import { formatBdt } from "@/lib/format";

describe("sport pages", () => {
  const menuSlugs = mainMenu
    .flatMap((item) => item.groups ?? [])
    .flatMap((group) => group.links)
    .filter((link) => link.href.startsWith("/sports/"))
    .map((link) => link.href.replace("/sports/", ""));

  it("are all in the menu, and the menu has no dead sport links", () => {
    expect([...menuSlugs].sort()).toEqual(
      sportPages.map((sport) => sport.slug).sort(),
    );
  });

  it("have prices for everything booked online", () => {
    for (const sport of sportPages.filter((item) => item.online)) {
      expect(sport.prices.length).toBeGreaterThan(0);
    }
  });

  it.each(sportFacts)(
    "show $name on the homepage at its lowest listed price",
    (fact) => {
      const page = sportPages.find((sport) => sport.slug === fact.id);
      const hire = page?.prices
        .flatMap((table) => table.rows)
        .filter((row) => !["Locker", "Racket rental"].includes(row.label));
      // Basketball also has a cheaper half court, which is its starting price.
      const lowest = Math.min(
        ...(hire ?? []).map((row) =>
          typeof row.price === "number"
            ? row.price
            : rateAt(defaultRates, row.price),
        ),
      );
      expect(fact.price).toContain(formatBdt(lowest));
    },
  );
});
