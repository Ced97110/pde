import { test, expect } from "@playwright/test";

// The opening: language and sound first, then the card, then one fixed screen driven by a tall page.
test.describe("/fr/descente", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/fr/descente");
  });

  test("asks for the language and the sound, then shows the card", async ({ page }) => {
    await expect(page.getByRole("link", { name: "English" })).toHaveAttribute("href", "/en/descente");
    await expect(page.locator("body > header")).toBeHidden();
    await page.getByRole("button", { name: "Sans le son" }).click();
    await expect(page.locator(".descent-title")).toHaveText("L’eau des Eaux Bleues");
  });

  test("keeps the whole text of the seven steps for a screen reader", async ({ page }) => {
    await expect(page.locator(".descent ol.sr-only > li")).toHaveCount(7);
    await expect(page.locator(".descent ol.sr-only")).toContainText("Une goutte s’en détache.");
  });

  test("opens the scroll only once the first picture has gathered, on a page of 16.6 screens", async ({ page }) => {
    await page.getByRole("button", { name: "Sans le son" }).click();
    await page.getByRole("button", { name: "Commencer" }).click({ timeout: 60_000 });
    await expect(page.locator("html")).toHaveClass(/descent-locked/);
    await expect(page.locator(".descent")).toHaveAttribute("data-phase", "descent", { timeout: 30_000 });
    await expect(page.locator("html")).not.toHaveClass(/descent-locked/);
    const screens = await page.evaluate(() => document.querySelector(".descent-track")!.getBoundingClientRect().height / window.innerHeight);
    expect(screens).toBeCloseTo(16.6, 1);
  });
});
