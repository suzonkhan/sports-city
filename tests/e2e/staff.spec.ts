import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Matches the value given to the test server in playwright.config.ts.
const passcode = "e2e-only-passcode";

async function scan(page: Page, title: string) {
  await expect(page).toHaveTitle(`${title} · ABG Sports City`);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
}

async function signIn(page: Page, value = passcode) {
  await page.getByLabel("Staff passcode").fill(value);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("the staff area is closed without signing in", async ({ page }) => {
  for (const path of ["/staff", "/staff/lookup"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/staff\/sign-in$/);
  }
  await signIn(page, "not-the-passcode");
  await expect(page.getByText("That passcode is not right.")).toBeVisible();
  await scan(page, "Staff sign-in");
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`book a walk-in, find it and sign out (${colorScheme})`, async ({
    page,
  }, info) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    // Each run has its own day and customer, as the server keeps bookings.
    const run =
      (info.project.name === "phone" ? 2 : 0) +
      (colorScheme === "dark" ? 1 : 0);
    const phone = `0160000000${run}`;

    await page.goto("/staff/sign-in");
    await signIn(page);
    await expect(page).toHaveURL(/\/staff$/);

    const squash = page.getByRole("link", { name: "Squash" });
    await squash.click();
    await expect(squash).toHaveAttribute("aria-current", "true");
    const day = page
      .getByRole("navigation", { name: "Day" })
      .getByRole("link")
      .nth(10 + run);
    await day.click();
    await expect(day).toHaveAttribute("aria-current", "true");

    const grid = page.getByRole("region", { name: "Day schedule" });
    await grid.getByRole("button", { name: /Free$/ }).first().click();
    await page
      .getByRole("button", { name: "Take BDT 2,000 cash and book" })
      .click();
    await expect(page.getByText("Enter your name.")).toBeVisible();

    await page.getByLabel("Customer name").fill("Desk Customer");
    await page.getByLabel("Customer mobile").fill(phone);
    await page.getByRole("checkbox", { name: /Pair of rackets/ }).check();
    await scan(page, "Staff schedule");
    await page
      .getByRole("button", { name: "Take BDT 2,300 cash and book" })
      .click();

    const panel = page.getByRole("complementary", { name: "Chosen slot" });
    await expect(panel.getByRole("status")).toContainText("BDT 2,300");
    await expect(panel).toContainText("Walk-in, cash to Front desk 1");
    await scan(page, "Staff schedule");

    await page.getByRole("link", { name: "Find a booking" }).click();
    await page.getByLabel("Name, mobile number or reference").fill(phone);
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page.getByText("1 found")).toBeVisible();
    await expect(page.getByRole("main")).toContainText("Pair of rackets");
    expect(page.url()).not.toContain(phone);
    await scan(page, "Find a booking");

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/staff\/sign-in$/);
    await page.goto("/staff/lookup");
    await expect(page).toHaveURL(/\/staff\/sign-in$/);
  });
}
