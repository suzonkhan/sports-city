import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Matches the value given to the test server in playwright.config.ts.
const passcode = "e2e-only-passcode";

/** Retried, as a page redraws and its buttons fade back after a save. */
async function scan(page: Page, title: string) {
  await expect(page).toHaveTitle(`${title} · ABG Sports City`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(async () => {
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  }).toPass({ timeout: 10_000 });
}

async function signIn(page: Page, who: string) {
  await page.goto("/admin/sign-in");
  await page.getByLabel("Who are you?").selectOption({ label: who });
  await page.getByLabel("Admin passcode").fill(passcode);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

const open = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "Admin" })
    .getByRole("link", { name })
    .click();

test("front desk cannot open the admin pages", async ({ page }) => {
  await signIn(page, "Front desk 2");
  await expect(
    page.getByRole("link", { name: "Reports", exact: true }),
  ).toHaveCount(0);
  for (const path of ["closures", "prices", "reports", "accounts"]) {
    await page.goto(`/admin/${path}`);
    await expect(page).toHaveURL(/\/admin$/);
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
    await scan(page, "Admin dashboard");

    await open(page, "Schedule");
    await expect(page).toHaveURL(/\/admin\/schedule$/);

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
    const free = grid.getByRole("button", { name: /^Court 2, .*Free/ });
    const time = (await free.first().textContent())!.split(", ")[1];
    const nextTime = (await free.nth(1).textContent())!.split(", ")[1];
    expect(time).toBeTruthy();
    expect(nextTime).toBeTruthy();

    await free.first().click();
    const panel = page.getByRole("dialog", { name: "Chosen slot" });
    await expect(panel).toBeVisible();
    await panel.getByLabel("Customer name").fill("Admin Customer");
    await panel.getByLabel("Customer mobile").fill(`0170000000${run}`);
    await panel.getByRole("button", { name: /cash and book/ }).click();

    await expect(panel.getByRole("status")).toContainText("Booked");
    // Wait for the grid to redraw before moving.
    const theirs = grid.getByRole("button", {
      name: `Court 2, ${time}, Booked`,
    });
    await expect(theirs).toBeVisible();
    await expect(
      panel.getByRole("button", { name: "Cancel booking" }),
    ).toHaveCount(0);
    await panel
      .getByRole("button", { name: "Re-schedule", exact: true })
      .click();
    await panel.getByLabel("New time").selectOption({ label: nextTime });
    await scan(page, "Admin schedule");
    await panel.getByRole("button", { name: "Move booking" }).click();
    await expect(panel.getByRole("status")).toContainText("Moved ABG-");
    await panel.getByRole("button", { name: "Close" }).click();
    await expect(panel).toHaveCount(0);

    const moved = grid.getByRole("button", {
      name: `Court 2, ${nextTime}, Booked`,
    });
    await expect(moved).toBeVisible();

    // Cancel from Booking list drawer, then check Reports.
    await open(page, "Booking list");
    await page
      .getByLabel("Name, mobile number or reference")
      .fill(`0170000000${run}`);
    await expect(page.getByText("1 booking")).toBeVisible();
    await page
      .getByRole("button", { name: /^Manage ABG-/ })
      .first()
      .click();
    const listDrawer = page.getByRole("dialog", { name: "Chosen booking" });
    await expect(listDrawer).toBeVisible();
    await listDrawer.getByRole("button", { name: "Cancel booking" }).click();
    await listDrawer.getByLabel("Reason").fill("Customer unwell");
    await listDrawer.getByLabel("Refund to record, BDT").fill("500");
    await scan(page, "Booking list");
    await listDrawer
      .getByRole("button", { name: "Confirm cancellation" })
      .click();
    await expect(listDrawer.getByRole("status")).toContainText(
      "Cancelled ABG-",
    );
    await listDrawer.getByRole("button", { name: "Close" }).click();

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
    await form.getByLabel("Reason, admin only").fill(`Net repair ${run}`);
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
    await scan(page, "Admin accounts");

    await page.goto("/sports/football");
    await expect(page.getByRole("main")).toContainText("BDT 26,000");
  });

  test(`schedule statuses, tabs, ball boy assignment and slot block (${colorScheme})`, async ({
    page,
  }, info) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    const run = runOf(info.project.name);
    const ballBoys = [
      "Ball boy Arif",
      "Ball boy Babul",
      "Ball boy Chanchal",
      "Ball boy Dipu",
    ];
    const chosenBoy = ballBoys[run];

    await signIn(page, "Manager");
    await open(page, "Schedule");
    await expect(page).toHaveURL(/\/admin\/schedule$/);

    // Top status filters: All, Free, Booked, Paying, Blocked (no Taken or Ended).
    const filters = page.getByRole("group", { name: "Filter slots by status" });
    for (const label of ["All", "Free", "Booked", "Paying", "Blocked"]) {
      await expect(
        filters.getByRole("button", { name: new RegExp(`^${label}`) }),
      ).toBeVisible();
    }
    const grid = page.getByRole("region", { name: "Day schedule" });
    await expect(grid).not.toContainText(
      /\bTaken\b|\bEnded\b|\bBDT\b|Walk-in:|Online:/,
    );

    await filters.getByRole("button", { name: /^Paying/ }).click();
    await expect(
      filters.getByRole("button", { name: /^Paying/ }),
    ).toHaveAttribute("aria-pressed", "true");
    await filters.getByRole("button", { name: /^All$/ }).click();

    // Past slots stay dimmed and clickable read-only when present.
    const pastSlot = grid.locator("button.opacity-50").first();
    if ((await pastSlot.count()) > 0) {
      await pastSlot.click();
      const panel = page.getByRole("dialog", { name: "Chosen slot" });
      await expect(panel).toBeVisible();
      await expect(
        panel.getByText(/This time has passed\. You can read the details/),
      ).toBeVisible();
      await expect(panel.getByLabel("Customer name")).toHaveCount(0);
      await expect(
        panel.getByRole("button", { name: "Block slot" }),
      ).toHaveCount(0);
      await panel.getByRole("button", { name: "Close" }).click();
    }

    // Use a clean future day per worker so parallel runs stay isolated.
    const squash = page.getByRole("link", { name: "Squash" });
    await squash.click();
    await expect(squash).toHaveAttribute("aria-current", "true");
    const day = page
      .getByRole("navigation", { name: "Day" })
      .getByRole("link")
      .nth(9 + run);
    await day.click();
    await expect(day).toHaveAttribute("aria-current", "true");

    // 1. Free slot shows Book and Block tabs; Block requires a reason, then transitions to Slot details/Payment.
    const freeSlot = grid
      .getByRole("button", { name: /^Court 3, .*Free/ })
      .first();
    await freeSlot.click();
    const panel = page.getByRole("dialog", { name: "Chosen slot" });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("tab", { name: "Book" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(panel.getByRole("tab", { name: "Block" })).toBeVisible();

    await panel.getByRole("tab", { name: "Block" }).click();
    await panel.getByRole("button", { name: "Block this slot" }).click();
    await expect(
      panel.getByText("Say why (at least 2 characters)."),
    ).toBeVisible();

    await panel.getByRole("button", { name: "Maintenance" }).click();
    await scan(page, "Admin schedule");
    await panel.getByRole("button", { name: "Block this slot" }).click();
    await expect(panel.getByRole("status")).toContainText(
      "Blocked slot: Maintenance.",
    );
    await expect(
      panel.getByRole("tab", { name: "Slot details" }),
    ).toHaveAttribute("aria-selected", "true");

    await panel.getByRole("tab", { name: "Payment" }).click();
    await expect(
      panel.getByText("No payment. This slot is off sale."),
    ).toBeVisible();
    await scan(page, "Admin schedule");

    await panel.getByRole("tab", { name: "Slot details" }).click();
    await panel.getByRole("button", { name: "Unblock slot" }).click();
    await expect(panel.getByRole("status")).toContainText(
      "Block removed. Slot is free again.",
    );
    await expect(panel.getByRole("tab", { name: "Book" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await panel.getByRole("button", { name: "Close" }).click();

    // 2. Book a Free slot, assign & remove a ball boy from Tab 1, and check Tab 2 Payment.
    await grid
      .getByRole("button", { name: /^Court 3, .*Free/ })
      .first()
      .click();
    await expect(panel).toBeVisible();
    await panel.getByLabel("Customer name").fill(`BallBoy Guest ${run}`);
    await panel.getByLabel("Customer mobile").fill(`0171000000${run}`);
    await panel.getByRole("button", { name: /cash and book/ }).click();
    await expect(panel.getByRole("status")).toContainText("Booked");

    const picker = panel.getByRole("combobox", { name: "Ball boy" });
    await picker.click();
    await picker.fill("zz-nobody");
    await expect(panel.getByText("No ball boy found.")).toBeVisible();
    await scan(page, "Admin schedule");

    await picker.fill(chosenBoy.replace("Ball boy ", ""));
    await panel.getByRole("option", { name: chosenBoy }).click();
    await expect(panel.getByRole("status")).toContainText(
      `${chosenBoy} assigned.`,
    );
    await expect(picker).toHaveValue(chosenBoy);

    // Check Payment tab shows paid details.
    await panel.getByRole("tab", { name: "Payment" }).click();
    await expect(panel.getByText("Paid in full")).toBeVisible();
    await expect(panel.getByText(/Cash at desk/)).toBeVisible();
    await scan(page, "Admin schedule");

    // Return to details tab and remove ball boy.
    await panel.getByRole("tab", { name: "Slot details" }).click();
    await panel.getByRole("button", { name: "Remove ball boy" }).click();
    await expect(panel.getByRole("status")).toContainText("Ball boy removed.");
    await panel.getByRole("button", { name: "Close" }).click();
  });
}
