import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const paths = [
  "/sports/padel",
  "/sports/futsal",
  "/sports/football",
  "/sports/badminton",
  "/sports/basketball",
  "/sports/squash",
  "/sports/swimming",
  "/sports/cricket",
  "/sports/boxing",
  "/blog",
  "/blog/padel-for-beginners-your-first-match",
  "/academy",
  "/membership",
  "/prices",
  "/contact",
  "/book",
  "/bookings",
];

for (const colorScheme of ["light", "dark"] as const) {
  for (const path of paths) {
    test(`${path} has no accessibility violations (${colorScheme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      // axe cannot see what is behind a fixed element and reports the header
      // against the page colour. At the top of the page, absolute draws the
      // same pixels and lets it measure against the dark opening.
      await page
        .getByRole("banner")
        .evaluate((header) => (header.style.position = "absolute"));
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    });
  }
}

test("a bookable sport leads to online booking, not a phone booking", async ({
  page,
}) => {
  await page.goto("/sports/futsal");
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: /call to book/i })).toHaveCount(
    0,
  );
  await main.getByRole("link", { name: "Book online" }).first().click();
  await expect(page).toHaveURL(/\/book\?sport=futsal$/);
});

test("an enquiry-only sport offers information, not booking", async ({
  page,
}) => {
  await page.goto("/sports/cricket");
  const main = page.getByRole("main");
  await expect(
    main.getByRole("link", { name: /call for information/i }).first(),
  ).toBeVisible();
  await expect(main.getByRole("link", { name: "Book online" })).toHaveCount(0);
});

// The status stays 200 because Cache Components sends the page shell before
// the address is checked, so the noindex tag keeps it out of search.
test("an unknown sport is not found", async ({ page }) => {
  await page.goto("/sports/curling");
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
  await expect(
    page.locator('meta[name="robots"][content="noindex"]').first(),
  ).toBeAttached();
});

test("a padel blog card opens its article", async ({ page }) => {
  await page.goto("/sports/padel");
  await page
    .getByRole("link", { name: "Padel for beginners: your first match" })
    .click();
  await expect(page).toHaveURL(/\/blog\/padel-for-beginners/);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Padel for beginners: your first match",
    }),
  ).toBeVisible();
});

test("an unknown blog post is not found", async ({ page }) => {
  await page.goto("/blog/no-such-post");
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
});

test("prices page switches sport tabs and shows iconic pricing cards", async ({
  page,
}) => {
  await page.goto("/prices");

  const tablist = page.getByRole("tablist", { name: "Sport prices" });
  await expect(tablist).toBeVisible();
  await expect(tablist.getByRole("tab", { name: /futsal/i })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("tabpanel", { name: /futsal/i })).toContainText(
    "BDT 5,000",
  );

  await tablist.getByRole("tab", { name: /padel/i }).click();
  await expect(page).toHaveURL(/\/prices\?sport=padel$/);
  const padelPanel = page.getByRole("tabpanel", { name: /padel/i });
  await expect(padelPanel).toBeVisible();
  await expect(padelPanel).toContainText("Padel coaching");
  await expect(padelPanel).toContainText("Padel academy");

  await page.goto("/prices?sport=cricket");
  const cricketPanel = page.getByRole("tabpanel", { name: /cricket/i });
  await expect(cricketPanel).toBeVisible();
  await expect(cricketPanel).toContainText("Anvir Cricket Stadium");
});

test("blog page lists all 9 posts and links articles to their sport", async ({
  page,
}) => {
  await page.goto("/blog");
  await expect(page.getByRole("main").locator("article")).toHaveCount(9);
  await page
    .getByRole("link", { name: "Futsal at ABG: Main zone vs South Zone" })
    .click();
  await expect(page).toHaveURL(
    /\/blog\/futsal-evening-slots-main-and-south-zone$/,
  );
  await expect(
    page.getByRole("main").getByRole("link", { name: "Book online" }),
  ).toHaveAttribute("href", "/book?sport=futsal");
});

test("contact page embeds Google Map and directions link", async ({ page }) => {
  await page.goto("/contact");
  const main = page.getByRole("main");
  await expect(
    main.locator('iframe[src*="maps.google.com/maps"]'),
  ).toBeVisible();
  await expect(
    main.getByRole("link", { name: /open in google maps/i }),
  ).toHaveAttribute("href", /google\.com\/maps/);
});

test("membership page shows membership tiers and walk-in swimming", async ({
  page,
}) => {
  await page.goto("/membership");
  const main = page.getByRole("main");
  await expect(
    main.getByRole("heading", { name: "Monthly", exact: true }),
  ).toBeVisible();
  await expect(
    main.getByRole("heading", { name: "Yearly", exact: true }),
  ).toBeVisible();
  await expect(
    main.getByRole("heading", { name: "Half-yearly", exact: true }),
  ).toBeVisible();
  await expect(
    main.getByRole("heading", { name: "Walk-in swimming", exact: true }),
  ).toBeVisible();
});

test("academy page shows all academy sections and timetable", async ({
  page,
}) => {
  await page.goto("/academy");
  const main = page.getByRole("main");
  await expect(
    main.getByRole("heading", { name: "Padel coaching", exact: true }),
  ).toBeVisible();
  await expect(
    main.getByRole("heading", { name: "Swimming academy", exact: true }),
  ).toBeVisible();
  await expect(
    main.getByRole("heading", { name: "Weekly timetable" }),
  ).toBeVisible();
  await expect(
    main.getByRole("heading", { name: "Football academy" }),
  ).toBeVisible();
  await expect(
    main.getByRole("heading", { name: "Cricket academy" }),
  ).toBeVisible();
});
