import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// The server keeps bookings in memory and they belong to a number, so each
// screen size has its own days and number.
const set = (project: string) =>
  project === "phone"
    ? { day: 9, phone: "01300000002" }
    : { day: 8, phone: "01300000001" };

async function scan(page: Page, title: string) {
  // The title arrives last, so it shows this page has finished arriving.
  await expect(page).toHaveTitle(`${title} · ABG Sports City`);
  // See pages.spec.ts: axe cannot see behind a fixed header.
  await page
    .getByRole("banner")
    .evaluate((header) => (header.style.position = "absolute"));
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
}

async function chooseDay(page: Page, day: number) {
  const link = page
    .getByRole("navigation", { name: "Day" })
    .getByRole("link")
    .nth(day);
  await link.click();
  await expect(link).toHaveAttribute("aria-current", "true");
}

async function takeFirstSlot(page: Page, next: string) {
  const slot = page
    .getByRole("main")
    .locator("button[aria-pressed]:not([disabled])")
    .filter({ visible: true })
    .first();
  await slot.click();
  await page
    .getByRole("button", { name: next, exact: true })
    .filter({ visible: true })
    .click();
}

async function signIn(page: Page, phone: string) {
  await page.getByRole("textbox", { name: "Your name" }).fill("Test Mover");
  await page.getByRole("textbox", { name: "Mobile number" }).fill(phone);
  await page.getByRole("button", { name: "Send code" }).click();
  const code = await page.getByTestId("demo-code").innerText();
  await page.getByRole("textbox", { name: "6-digit code" }).fill(code);
  await page.getByRole("button", { name: "Confirm number" }).click();
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`move a booking once and pay the difference (${colorScheme})`, async ({
    page,
    browser,
  }, info) => {
    const mine = set(info.project.name);
    const day = mine.day + (colorScheme === "dark" ? 2 : 0);
    // A number of its own, so the two themes do not see each other's bookings.
    const phone =
      colorScheme === "dark"
        ? `${mine.phone}`.replace("013", "014")
        : mine.phone;
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });

    await page.goto("/book?sport=padel&court=outdoor");
    await chooseDay(page, day);
    await takeFirstSlot(page, "Continue to payment");
    await signIn(page, phone);
    await page.getByRole("button", { name: "Pay BDT 5,000 (demo)" }).click();
    await expect(page).toHaveURL(/\/book\/confirmed\/ABG-/);
    const reference = page.url().split("/").at(-1)!;

    await page
      .getByRole("main")
      .getByRole("link", { name: "My bookings" })
      .click();
    await scan(page, "My bookings");
    await page.getByRole("link", { name: `Reschedule ${reference}` }).click();

    await expect(
      page.getByRole("heading", { name: "Move your booking" }),
    ).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Sport" })).toHaveCount(
      0,
    );
    await page
      .getByRole("navigation", { name: "Court type" })
      .getByRole("link", { name: "Indoor" })
      .click();
    await expect(
      page.getByRole("heading", { name: "Indoor court 1", exact: true }),
    ).toBeVisible();
    await scan(page, "Move your booking");
    await takeFirstSlot(page, "Continue");

    const pay = page.getByRole("button", { name: "Pay BDT 3,000 (demo)" });
    await expect(pay).toBeVisible();
    await scan(page, "Confirm and pay");
    await pay.click();

    const main = page.getByRole("main");
    await expect(main).toContainText("Your booking has moved.");
    await expect(main).toContainText(reference);
    await expect(main).toContainText("BDT 8,000");

    await main.getByRole("link", { name: "My bookings" }).click();
    await expect(page.getByText("Already moved once.")).toBeVisible();
    await expect(
      page.getByRole("link", { name: `Reschedule ${reference}` }),
    ).toHaveCount(0);

    // Someone else cannot open the move or the receipt.
    const other = await (await browser.newContext()).newPage();
    await other.goto(`/book/reschedule/${reference}`);
    await expect(other.getByText("That booking was not found.")).toBeVisible();
    await other.goto(`/book/confirmed/${reference}`);
    await expect(other.getByText("No booking to show")).toBeVisible();
    await other.context().close();

    // Signing out hides the bookings on this device.
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(
      page.getByRole("textbox", { name: "Mobile number" }),
    ).toBeVisible();
    await scan(page, "My bookings");
    await page.goto(`/book/confirmed/${reference}`);
    await expect(page.getByText("No booking to show")).toBeVisible();

    // The same number brings them back.
    await page.goto("/bookings");
    await signIn(page, phone);
    await expect(page.getByText(reference)).toBeVisible();
  });
}
