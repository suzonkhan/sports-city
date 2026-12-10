import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Matches the value given to the test server in playwright.config.ts.
const passcode = "e2e-only-passcode";

async function scan(page: Page, title: string) {
  await expect(page).toHaveTitle(`${title} · ABG Sports City`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
}

async function signIn(page: Page, value = passcode) {
  await page.getByLabel("Admin passcode").fill(value);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("the admin area is closed without signing in and /staff redirects", async ({
  page,
}) => {
  for (const path of ["/admin", "/admin/schedule", "/admin/lookup", "/staff"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/sign-in$/);
  }
  await signIn(page, "not-the-passcode");
  await expect(page.getByText("That passcode is not right.")).toBeVisible();
  await scan(page, "Admin sign-in");
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`dashboard, walk-in booking, lookup and sign out (${colorScheme})`, async ({
    page,
  }, info) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    // Each run has its own day and customer, as the server keeps bookings.
    const run =
      (info.project.name === "phone" ? 2 : 0) +
      (colorScheme === "dark" ? 1 : 0);
    const phone = `0160000000${run}`;

    await page.goto("/admin/sign-in");
    await signIn(page);
    await expect(page).toHaveURL(/\/admin$/);
    await scan(page, "Admin dashboard");

    await page
      .getByRole("navigation", { name: "Admin" })
      .getByRole("link", { name: "Schedule" })
      .click();
    await expect(page).toHaveURL(/\/admin\/schedule$/);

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
    await grid.getByRole("button", { name: /Free/ }).first().click();

    const panel = page.getByRole("dialog", { name: "Chosen slot" });
    await expect(panel).toBeVisible();
    await panel
      .getByRole("button", { name: "Take BDT 2,000 cash and book" })
      .click();
    await expect(panel.getByText("Enter your name.")).toBeVisible();

    await panel.getByLabel("Customer name").fill("Desk Customer");
    await panel.getByLabel("Customer mobile").fill(phone);
    await panel.getByRole("checkbox", { name: /Pair of rackets/ }).check();
    await scan(page, "Admin schedule");
    await panel
      .getByRole("button", { name: "Take BDT 2,300 cash and book" })
      .click();

    await expect(panel.getByRole("status")).toContainText("BDT 2,300");
    await expect(panel).toContainText("Walk-in desk");

    const picker = panel.getByRole("combobox", { name: "Ball boy" });
    await picker.click();
    const boy = [
      "Ball boy Emon",
      "Ball boy Faruk",
      "Ball boy Gias",
      "Ball boy Habib",
    ][run];
    await panel.getByRole("option", { name: boy }).click();
    await expect(panel.getByRole("status")).toContainText(`${boy} assigned.`);
    await panel.getByRole("button", { name: "Remove ball boy" }).click();
    await expect(panel.getByRole("status")).toContainText("Ball boy removed.");

    await scan(page, "Admin schedule");
    await panel.getByRole("button", { name: "Close" }).click();
    await expect(panel).toHaveCount(0);

    await page
      .getByRole("navigation", { name: "Admin" })
      .getByRole("link", { name: "Booking list" })
      .click();

    await page.getByRole("button", { name: /Advanced filters/ }).click();
    await page.getByLabel("Rackets & gear").selectOption("with-extras");
    await page.getByLabel("Min total (BDT)").fill("2300");
    await page.getByLabel("Name, mobile number or reference").fill(phone);
    await expect(page.getByText("1 booking")).toBeVisible();
    await expect(page.getByRole("main")).toContainText("Pair of rackets");
    expect(page.url()).not.toContain(phone);
    await scan(page, "Booking list");

    await page
      .getByRole("button", { name: /^Manage ABG-/ })
      .first()
      .click();
    const listDrawer = page.getByRole("dialog", { name: "Chosen booking" });
    await expect(listDrawer).toBeVisible();
    await expect(
      listDrawer.getByRole("tab", { name: "Slot details" }),
    ).toHaveAttribute("aria-selected", "true");
    await listDrawer.getByRole("tab", { name: "Payment" }).click();
    await expect(listDrawer.getByText("Paid in full")).toBeVisible();
    await scan(page, "Booking list");
    await listDrawer.getByRole("button", { name: "Close" }).click();

    await page.getByRole("button", { name: "Clear all" }).click();
    await expect(page.getByLabel("Min total (BDT)")).toHaveValue("");

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/admin\/sign-in$/);
    await page.goto("/admin/lookup");
    await expect(page).toHaveURL(/\/admin\/sign-in$/);
  });
}
