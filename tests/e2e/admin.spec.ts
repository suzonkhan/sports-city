import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Matches the value given to the test server in playwright.config.ts.
const passcode = "e2e-only-passcode";

/** Retried, as a page redraws and its buttons fade back after a save. */
async function scan(page: Page, title: string) {
  await expect(page).toHaveTitle(`${title} · ABG Sports City`);
  await expect(async () => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  }).toPass({ timeout: 10_000 });
}

async function signIn(page: Page, who: string) {
  await page.goto("/staff/sign-in");
  await page.getByLabel("Who are you?").selectOption({ label: who });
  await page.getByLabel("Staff passcode").fill(passcode);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/staff$/);
}

const open = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "Staff" })
    .getByRole("link", { name })
    .click();

test("front desk cannot open the admin pages", async ({ page }) => {
  await signIn(page, "Front desk 2");
  await expect(
    page.getByRole("link", { name: "Reports", exact: true }),
  ).toHaveCount(0);
  for (const path of ["closures", "prices", "reports", "accounts"]) {
    await page.goto(`/staff/${path}`);
    await expect(page).toHaveURL(/\/staff$/);
  }
});

for (const colorScheme of ["light", "dark"] as const) {
  // The server keeps what is changed, so each run touches its own records.
  const runOf = (project: string) =>
    (project === "phone" ? 2 : 0) + (colorScheme === "dark" ? 1 : 0);

  test(`move and cancel a booking, then report it (${colorScheme})`, async ({
    page,
  }, info) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    const run = runOf(info.project.name);
    await signIn(page, "Manager");

    const squash = page.getByRole("link", { name: "Squash" });
    await squash.click();
    await expect(squash).toHaveAttribute("aria-current", "true");
    const day = page
      .getByRole("navigation", { name: "Day" })
      .getByRole("link")
      .nth(5 + run);
    await day.click();
    await expect(day).toHaveAttribute("aria-current", "true");

    const grid = page.getByRole("region", { name: "Day schedule" });
    const free = grid.getByRole("button", { name: /^Court 2, .*Free$/ });
    await free.first().click();
    await page.getByLabel("Customer name").fill("Admin Customer");
    await page.getByLabel("Customer mobile").fill(`0170000000${run}`);
    await page.getByRole("button", { name: /cash and book/ }).click();

    const panel = page.getByRole("complementary", { name: "Chosen slot" });
    await expect(panel.getByRole("status")).toContainText("Booked");
    // Wait for the grid to redraw before reading which times are free.
    const theirs = grid.getByRole("button", { name: /Admin Customer/ });
    await expect(theirs).toBeVisible();
    const time = (await free.first().textContent())!.split(", ")[1];
    await panel.getByRole("button", { name: "Move", exact: true }).click();
    await panel.getByLabel("New time").selectOption({ label: time });
    await scan(page, "Staff schedule");
    await panel.getByRole("button", { name: "Move booking" }).click();
    await expect(panel.getByRole("status")).toContainText("Moved ABG-");

    await expect(theirs).toHaveAccessibleName(new RegExp(`, ${time},`));
    await theirs.click();
    await panel.getByRole("button", { name: "Cancel booking" }).click();
    await panel.getByLabel("Reason").fill("Customer unwell");
    await panel.getByLabel("Refund to record, BDT").fill("500");
    await scan(page, "Staff schedule");
    await panel.getByRole("button", { name: "Confirm cancellation" }).click();
    await expect(panel.getByRole("status")).toContainText("Cancelled ABG-");

    // This run's day alone, as other runs record refunds on theirs.
    const date = new Date(
      Date.now() + (5 + run) * 86_400_000,
    ).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
    await open(page, "Reports");
    await page.getByLabel("From", { exact: true }).fill(date);
    await page.getByLabel("To", { exact: true }).fill(date);
    await page.getByRole("button", { name: "Show" }).click();
    await expect(page.getByRole("region", { name: "Total" })).toContainText(
      "BDT 500",
    );
    await scan(page, "Reports");
  });

  test(`closures, prices and accounts (${colorScheme})`, async ({
    page,
  }, info) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    const run = runOf(info.project.name);
    await signIn(page, "Manager");

    await open(page, "Closures");
    const form = page.getByRole("form", { name: "Block time" });
    await form.getByLabel("Sport").selectOption("badminton");
    await form.getByLabel("Court").selectOption({ label: `Court ${9 + run}` });
    const last = new Date(Date.now() + 14 * 86_400_000);
    await form
      .getByLabel("Date")
      .fill(last.toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" }));
    await form.getByRole("button", { name: "Block time" }).click();
    await expect(page.getByText("Say why.")).toBeVisible();
    await form.getByLabel("Reason, staff only").fill(`Net repair ${run}`);
    await form.getByRole("button", { name: "Block time" }).click();
    await expect(page.getByText(`Net repair ${run}`)).toBeVisible();

    const court = `Badminton, Court ${5 + run}`;
    await page.getByText(/^Badminton: \d+ of 12 open$/).click();
    await page.getByRole("button", { name: `Close ${court}` }).click();
    await scan(page, "Closures");
    await page.getByRole("button", { name: `Reopen ${court}` }).click();
    await expect(
      page.getByRole("button", { name: `Close ${court}` }),
    ).toBeVisible();

    await open(page, "Prices");
    // Every run sets the same value, and no other test reads this one.
    await page.getByLabel("Football, floodlit").fill("26000");
    await page.getByRole("button", { name: "Save prices" }).click();
    await expect(page.getByText("Prices saved.")).toBeVisible();
    // Far ahead, so no booking test is charged holiday prices.
    await page.getByLabel("Holiday date").fill(`2030-01-0${run + 1}`);
    await page.getByRole("button", { name: "Add holiday" }).click();
    await expect(page.getByText(/ 2030$/).first()).toBeVisible();
    await scan(page, "Prices and holidays");

    await open(page, "Accounts");
    const name = `Test desk ${run}`;
    await page.getByLabel("New account name").fill(name);
    await page.getByRole("button", { name: "Add account" }).click();
    await page.getByRole("button", { name: `Switch off ${name}` }).click();
    await expect(
      page.getByRole("button", { name: `Switch on ${name}` }),
    ).toBeVisible();
    await scan(page, "Staff accounts");

    await page.goto("/sports/football");
    await expect(page.getByRole("main")).toContainText("BDT 26,000");
  });
}
