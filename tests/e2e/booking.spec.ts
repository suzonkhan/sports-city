import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The server keeps bookings in memory, so each screen size uses its own day.
const dayFor = (project: string) => (project === "phone" ? 3 : 2);

async function pickSlot(page: Page, sport: string, day: number) {
  await page.goto(`/book?sport=${sport}`);
  const link = page
    .getByRole("navigation", { name: "Day" })
    .getByRole("link")
    .nth(day);
  await link.click();
  // The address changes before the new day’s slots arrive.
  await expect(link).toHaveAttribute("aria-current", "true");
  const slot = page
    .getByRole("main")
    .locator("button[aria-pressed]:not([disabled])")
    .filter({ visible: true })
    .first();
  await slot.click();
  await expect(slot).toHaveAttribute("aria-pressed", "true");
}

const proceed = (page: Page) =>
  page
    .getByRole("button", { name: "Continue to payment" })
    .filter({ visible: true })
    .click();

async function scan(page: Page) {
  // After a client navigation the title arrives a moment after the content.
  await expect(page).toHaveTitle(/ABG Sports City/);
  // See pages.spec.ts: axe cannot see behind a fixed header.
  await page
    .getByRole("banner")
    .evaluate((header) => (header.style.position = "absolute"));
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`book, confirm the number and pay (${colorScheme})`, async ({
    page,
  }, info) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    const day = dayFor(info.project.name) + (colorScheme === "dark" ? 2 : 0);

    await pickSlot(page, "padel", day);
    await page.getByRole("button", { name: "One racket more" }).click();
    const order = page.getByRole("complementary", { name: "Your booking" });
    await expect(order).toContainText("BDT 8,250");
    await scan(page);
    await proceed(page);

    await expect(page).toHaveURL(/\/book\/checkout\//);
    await expect(page.getByRole("timer")).toBeVisible();
    await page.getByRole("button", { name: "Send code" }).click();
    await expect(page.getByText("Enter your name.")).toBeVisible();
    await scan(page);

    await page.getByLabel("Your name").fill("Test Player");
    await page
      .getByRole("textbox", { name: "Mobile number" })
      .fill("01300000000");
    await page.getByRole("button", { name: "Send code" }).click();
    const code = await page.getByTestId("demo-code").innerText();
    await page.getByLabel("6-digit code").fill(code);
    await page.getByRole("button", { name: "Confirm number" }).click();

    const pay = page.getByRole("button", { name: "Pay BDT 8,250 (demo)" });
    await expect(pay).toBeVisible();
    await scan(page);
    await pay.click();

    await expect(page).toHaveURL(/\/book\/confirmed\/ABG-/);
    const main = page.getByRole("main");
    await expect(main).toContainText("This is a demo");
    await expect(main).toContainText("BDT 8,250");
    await scan(page);
  });
}

test("a held slot is taken for others, and the hold is private", async ({
  page,
  browser,
}, info) => {
  const day = dayFor(info.project.name) + 4;
  await pickSlot(page, "squash", day);
  const chosen = await page
    .locator("main button[aria-pressed=true]")
    .innerText();
  const court = await page
    .locator("main button[aria-pressed=true] .sr-only")
    .innerText();
  const board = page.url();
  await proceed(page);
  await expect(page.getByRole("timer")).toBeVisible();

  const other = await (await browser.newContext()).newPage();
  await other.goto(page.url());
  await expect(other.getByText("This hold has ended")).toBeVisible();

  await other.goto(board);
  const time = chosen.match(/[0-9]+:[0-9]{2} [AP]M/)![0];
  await expect(
    other.getByRole("button", {
      name: `${court.trim()} ${time} Taken`,
      exact: true,
    }),
  ).toBeDisabled();
  await other.context().close();

  await page.getByRole("button", { name: "Choose another time" }).click();
  await expect(page).toHaveURL(/\/book\?sport=squash&date=/);
});

test("someone else's reference shows nothing", async ({ page }) => {
  await page.goto("/book/confirmed/ABG-AAAAAA");
  await expect(page.getByText("No booking to show")).toBeVisible();
});
