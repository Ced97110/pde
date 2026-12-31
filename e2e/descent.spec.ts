import { test, expect } from "@playwright/test";

// The opening: a card over the first picture, then one fixed screen driven by a tall page.
test.describe("/fr/descente", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/fr/descente");
  });

  test("shows a picture and the card at once, with the language and no choice of sound", async ({ page }) => {
    await expect(page.locator(".descent-title")).toHaveText("L’eau des Eaux Bleues");
    const picture = page.locator(".descent-card img");
    await expect(picture).toBeVisible();
    expect(await picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(1000);
    await expect(page.getByRole("link", { name: "English" })).toHaveAttribute("href", "/en/descente");
    await expect(page.locator("body > header")).toBeHidden();
    await expect(page.locator(".descent").getByRole("button", { name: /son/i })).toHaveCount(0);
  });

  test("keeps the text of the seven steps for a screen reader", async ({ page }) => {
    await expect(page.locator(".descent ol.sr-only > li")).toHaveCount(7);
    await expect(page.locator(".descent ol.sr-only")).toContainText("Une goutte tombe.");
  });

  test("opens the scroll on a page of 17.2 screens, sets the text five times larger, and goes on to the island after the starfish", async ({ page }) => {
    test.setTimeout(240_000);
    await page.getByRole("button", { name: "Commencer" }).click({ timeout: 60_000 });
    const descent = page.locator(".descent");
    await expect(descent).toHaveAttribute("data-phase", "descent");
    const screens = await page.evaluate(() => document.querySelector(".descent-track")!.getBoundingClientRect().height / window.innerHeight);
    expect(screens).toBeCloseTo(17.2, 1);
    await expect(page.locator(".descent-text[data-shown] .descent-line")).toHaveCSS("font-size", "90px");

    // Thrown to the end of the page: the starfish is still shown first, with the way on under it.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.getByRole("button", { name: "Voir l’île" })).toBeVisible({ timeout: 180_000 });
    await expect(descent).toHaveAttribute("data-phase", "descent");
    // Scrolling on leaves for the island.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(descent).toHaveAttribute("data-phase", /rising|map/, { timeout: 30_000 });
  });
});
