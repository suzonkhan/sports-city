import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const passcode = "e2e-only-passcode";

async function scan(page: Page, title: string) {
  await expect(page).toHaveTitle(`${title} · ABG Sports City`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(async () => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  }).toPass({ timeout: 10_000 });
}

async function signIn(page: Page, who = "Manager") {
  await page.goto("/admin/sign-in");
  await page.getByLabel("Who are you?").selectOption({ label: who });
  await page.getByLabel("Admin passcode").fill(passcode);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });
}

test("3D venue route requires sign-in and /staff/venue redirects", async ({
  page,
}) => {
  await page.goto("/admin/venue");
  await expect(page).toHaveURL(/\/admin\/sign-in$/);
  await page.goto("/staff/venue");
  await expect(page).toHaveURL(/\/admin\/sign-in$/);
});

for (const colorScheme of ["light", "dark"] as const) {
  const runOf = (project: string) =>
    (project === "phone" ? 2 : 0) + (colorScheme === "dark" ? 1 : 0);

  test(`3D Live View filters, toggles perspective and takes a walk-in (${colorScheme})`, async ({
    page,
  }, info) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    const run = runOf(info.project.name);
    const phone = `0150000000${run}`;

    await signIn(page, "Manager");

    await page
      .getByRole("navigation", { name: "Admin" })
      .getByRole("link", { name: "Live Venue" })
      .click();
    await expect(page).toHaveURL(/\/admin\/venue$/);
    await scan(page, "3D Live View");

    // Initially Top view, toggle to 3D view
    await expect(
      page.getByRole("button", { name: "Top view" }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "3D view" }).click();
    await expect(page.getByRole("button", { name: "3D view" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Filter to Squash
    const sportNav = page.getByRole("navigation", { name: "Sport" });
    await sportNav.getByRole("button", { name: "Squash" }).click();
    const floor = page.getByRole("region", { name: "3D Venue Floor" });
    await expect(floor.getByRole("region", { name: "Squash" })).toBeVisible();
    await expect(
      floor.getByRole("region", { name: "Padel Outdoor" }),
    ).toHaveCount(0);

    // Switch to a clean future date via SlidingLinks Day strip
    const day = page
      .getByRole("navigation", { name: "Day" })
      .getByRole("link")
      .nth(6 + run);
    await day.click();
    await expect(day).toHaveAttribute("aria-current", "true");

    // Open Squash again after date navigation
    await page
      .getByRole("navigation", { name: "Sport" })
      .getByRole("button", { name: "Squash" })
      .click();

    await floor.getByRole("button", { name: /Court 2/ }).click();
    const drawer = page.getByRole("dialog", { name: "Court 2" });
    await expect(drawer).toBeVisible();
    await drawer
      .getByRole("button", { name: /BDT 2,000/ })
      .first()
      .click();
    await drawer.getByLabel("Customer name").fill("Venue 3D Guest");
    await drawer.getByLabel("Customer mobile").fill(phone);
    await drawer.getByRole("button", { name: /cash and book/ }).click();

    await expect(drawer.getByRole("status")).toContainText("Booked ABG-");
    await scan(page, "3D Live View");
    await drawer.getByRole("button", { name: "Close" }).click();
    await expect(drawer).toHaveCount(0);

    // Search finds the newly booked reservation on the 3D page
    await page.getByLabel("Search bookings on this day").fill(phone);
    await expect(
      page.getByRole("listbox", { name: "Matching bookings" }),
    ).toContainText("Venue 3D Guest");
  });
}
