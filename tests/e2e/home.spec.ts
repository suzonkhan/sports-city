import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const colorScheme of ["light", "dark"] as const) {
  test(`home page has no accessibility violations (${colorScheme})`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("the theme button toggles and the choice survives a reload", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("the dark header and footer keep the white logo", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  for (const landmark of ["banner", "contentinfo"] as const) {
    await expect(
      page.getByRole(landmark).getByRole("img", { name: "ABG Sports City" }),
    ).toHaveAttribute("src", /white/);
  }
});

test("scrolling changes the sport", async ({ page }) => {
  await page.goto("/");
  await page.locator("#sports").evaluate((node) => {
    const top = window.scrollY + node.getBoundingClientRect().top;
    window.scrollTo({
      top: top + window.innerHeight * 1.6,
      behavior: "instant",
    });
  });
  await expect(page.getByRole("tab", { name: "Padel" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("tabpanel")).toContainText("12 indoor");
});

test("the sport rail works with the keyboard", async ({ page }) => {
  await page.goto("/");
  const futsal = page.getByRole("tab", { name: "Futsal" });
  const football = page.getByRole("tab", { name: "Football" });
  // The first press can land before the page is interactive on a busy machine.
  await expect(async () => {
    await futsal.focus();
    await futsal.press("ArrowRight");
    await expect(football).toBeFocused({ timeout: 1000 });
  }).toPass();
  await expect(page.getByRole("tabpanel")).toContainText("BDT 20,000");
});

test("the hero video stays still when less motion is asked for", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Play video" })).toBeVisible();
});

test("the menu opens and closes on small screens", async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, "The menu button is only shown on small screens");
  await page.goto("/");
  const button = page.getByRole("button", { name: "Menu" });
  await button.click();
  const menu = page.getByRole("navigation", { name: "Mobile" });
  await menu.getByText("Sports", { exact: true }).click();
  await menu.getByRole("link", { name: "Squash" }).click();
  await expect(page).toHaveURL(/\/sports\/squash$/);
  await expect(menu).toBeHidden();
});

test("the Sports dropdown opens, closes and leads to a sport", async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, "Small screens use the menu button");
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  const button = nav.getByRole("button", { name: "Sports" });
  const padel = nav.getByRole("link", { name: "Padel", exact: true });

  await button.click();
  await expect(padel).toBeVisible();
  await padel.focus();
  await padel.press("Escape");
  await expect(padel).toBeHidden();
  await expect(button).toBeFocused();

  await button.click();
  await padel.click();
  await expect(page).toHaveURL(/\/sports\/padel$/);
  await expect(padel).toBeHidden();
});
