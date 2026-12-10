import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function scan(page: Page, modalOpen = false) {
  await expect(page).toHaveTitle("My bookings · ABG Sports City");
  if (!modalOpen) {
    await page
      .getByRole("banner")
      .evaluate((header) => (header.style.position = "absolute"));
  }
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`elite demo member 01814758170 sees history, QR gate passes and manages profile (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/bookings");

    await page.getByRole("button", { name: "Fill demo details" }).click();
    await page.getByRole("button", { name: "Send code" }).click();
    const code = await page.getByTestId("demo-code").innerText();
    await page.getByRole("textbox", { name: "6-digit code" }).fill(code);
    await page.getByRole("button", { name: "Confirm number" }).click();

    await expect(page.getByText("ABG-ELT-8170")).toBeVisible();
    await expect(page.getByText("ABG-PAD882").first()).toBeVisible();
    await expect(page.getByText("ABG-BAD367").first()).toBeVisible();
    await expect(
      page.getByRole("img", { name: "Gate pass QR code for ABG-PAD882" }),
    ).toBeVisible();

    await scan(page);

    // Open Gate Pass dialog and verify accessibility
    await page
      .getByRole("button", { name: "Open QR Gate Pass for ABG-PAD882" })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("VALID GATE PASS");
    await scan(page, true);
    await page.getByRole("button", { name: "Close Gate Pass" }).click();
    await expect(dialog).toHaveCount(0);

    // Switch to Profile & Preferences, save update, and check accessibility
    await page.getByRole("tab", { name: "Profile & Preferences" }).click();
    await expect(page.getByLabel("Full name")).toBeVisible();
    await page.getByLabel("Primary sport").selectOption("futsal");
    await page.getByRole("button", { name: "Save profile" }).click();
    await expect(
      page.getByText("Member profile and court preferences saved."),
    ).toBeVisible();
    await scan(page);
  });
}
