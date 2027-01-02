import { test, expect } from "@playwright/test";

test("opens on the beach, then the residence, then each apartment", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/fr/galerie");
  await expect(page.locator("#gallery h2")).toHaveText(["La plage", "La résidence et le jardin", "Sapotille", "Maracudja", "Carambole"]);
  await expect(page.locator("#gallery .grid > div")).toHaveCount(41);
  await expect(page.locator("#gallery img").first()).toHaveAttribute("src", /2026-12-29-1/);
  await expect(page.locator("#photos-maracudja").getByRole("link", { name: "Voir l'appartement" })).toHaveAttribute("href", "/fr/gites/maracudja");
});

test("walks from one photograph to the next, across the groups, and back", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr/galerie#photo-5");
  const open = page.locator(".lightbox:target");
  await expect(open.locator(".lightbox-count")).toHaveText("6 / 41");
  await open.getByRole("link", { name: "Photo suivante" }).click();
  await expect(open).toHaveAttribute("id", "photo-6");
  await page.keyboard.press("ArrowLeft");
  await expect(open).toHaveAttribute("id", "photo-5");
  await page.keyboard.press("Escape");
  await expect(open).toHaveCount(0);
});

test("has no previous on the first photograph and no next on the last", async ({ page }) => {
  await page.goto("/fr/galerie");
  await expect(page.locator("#photo-0 .lightbox-previous")).toHaveCount(0);
  await expect(page.locator("#photo-40 .lightbox-next")).toHaveCount(0);
  await page.goto("/en/gites/carambole");
  await expect(page.locator("#photo-3 .lightbox-next")).toHaveCount(0);
  await expect(page.locator("#photo-3 .lightbox-previous")).toHaveAttribute("aria-label", "Previous photo");
});

test("keeps the viewer working without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr/galerie#photo-1");
  await page.locator(".lightbox:target .lightbox-next").click();
  await expect(page.locator(".lightbox:target")).toHaveAttribute("id", "photo-2");
  await context.close();
});
