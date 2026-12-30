import { test, expect, type Page } from "@playwright/test";
import { worstInkContrast } from "./contrast";

const open = async (page: Page, width: number, height: number, route = "/fr") => {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(route);
};

test("follows one day, from the room to the night", async ({ page }) => {
  await open(page, 1440, 900);
  const order = await page.locator("main section").evaluateAll((list) =>
    list.map((el) => ["hero", "manifesto", "beach-cover", "sunrise", "lagoon", "distances", "host", "reviews", "night", "beach"].find((name) => el.classList.contains(name))),
  );
  expect(order).toEqual(["hero", "manifesto", "beach", "beach-cover", "sunrise", "lagoon", "distances", "host", "reviews", "night"]);
});

for (const [width, height] of [[1920, 1080], [1440, 900], [1024, 768]]) {
  test(`writes the sunrise title in a readable sky at ${width}px`, async ({ page }) => {
    await open(page, width, height);
    const title = page.locator(".sunrise-title");
    await title.scrollIntoViewIfNeeded();
    const photo = page.locator(".sunrise-photo");
    await photo.evaluate((image: HTMLImageElement) => image.decode());
    expect(await photo.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain("paysage");
    const box = (await title.boundingBox())!;
    await title.evaluate((el) => (el.style.visibility = "hidden"));
    expect(await worstInkContrast(page, await page.screenshot({ clip: box }))).toBeGreaterThanOrEqual(3);
  });
}

for (const [width, height] of [[768, 1024], [1024, 1366], [390, 844], [320, 640]]) {
  test(`puts the sunrise title under the upright photo at ${width}x${height}`, async ({ page }) => {
    await open(page, width, height);
    const photo = page.locator(".sunrise-photo");
    await photo.scrollIntoViewIfNeeded();
    await photo.evaluate((image: HTMLImageElement) => image.decode());
    expect(await photo.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain("portrait");
    const [image, title] = [(await photo.boundingBox())!, (await page.locator(".sunrise-title").boundingBox())!];
    expect(title.y).toBeGreaterThanOrEqual(image.y + image.height);
  });
}

// Where the house stands in the 1400x934 photo, as shares of its width and height.
const HOUSE = { left: 0.515, right: 0.57, top: 0.57, bottom: 0.64 };

for (const [width, height] of [[1440, 900], [768, 1024], [390, 844]]) {
  test(`keeps the house in the photo taken from the sand at ${width}px`, async ({ page }) => {
    await open(page, width, height);
    const photo = page.locator(".lagoon img").nth(1);
    await photo.scrollIntoViewIfNeeded();
    const shown = await photo.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const scale = Math.max(box.width / 1400, box.height / 934);
      const hidden = { x: 1400 * scale - box.width, y: 934 * scale - box.height };
      const [x, y] = getComputedStyle(el).objectPosition.split(" ").map((value) => parseFloat(value) / 100);
      return {
        left: (hidden.x * x) / (1400 * scale),
        right: (hidden.x * x + box.width) / (1400 * scale),
        top: (hidden.y * y) / (934 * scale),
        bottom: (hidden.y * y + box.height) / (934 * scale),
      };
    });
    expect(shown.left).toBeLessThan(HOUSE.left);
    expect(shown.right).toBeGreaterThan(HOUSE.right);
    expect(shown.top).toBeLessThan(HOUSE.top);
    expect(shown.bottom).toBeGreaterThan(HOUSE.bottom);
  });
}

test("ends on the colour of the footer, so the night runs into it", async ({ page }) => {
  await open(page, 1440, 900);
  await expect(page.locator(".night")).toHaveCSS("background-color", "rgb(11, 58, 61)");
  await expect(page.locator("footer")).toHaveCSS("background-color", "rgb(11, 58, 61)");
});

test("is translated", async ({ page }) => {
  await open(page, 1440, 900, "/en");
  await expect(page.locator(".distances h2")).toHaveText("From your door");
  await expect(page.locator(".sunrise-title")).toHaveText("Swim at sunrise, in perfect peace");
});

for (const route of ["/fr", "/en", "/fr/situation"]) {
  for (const width of [320, 390, 768, 1024]) {
    test(`stays inside the viewport on ${route} at ${width}px`, async ({ page }) => {
      await open(page, width, 800, route);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  }
}

test("lists every place of the map and opens its card on a click", async ({ page }) => {
  await open(page, 1440, 900);
  const island = page.locator(".island");
  await expect(island.locator(".island-list button")).toHaveText([
    /La plage.*à votre porte/, /Le bourg.*5 min à pied/, /L’îlet du Gosier.*20 min en voiture/, /La Pointe des Châteaux.*40 min/,
    /La Pointe de la Grande Vigie.*40 min/, /Malendure.*La Basse-Terre/, /La cascade aux Écrevisses.*La Basse-Terre/, /La Soufrière.*La Basse-Terre/, /Les bains chauds.*La Basse-Terre/,
  ]);
  const place = island.getByRole("button", { name: /La Pointe des Châteaux/, pressed: false });
  await place.click();
  await expect(island.locator(".island-card h3")).toHaveText("La Pointe des Châteaux");
  await expect(island.locator(".island-facts")).toHaveText("40 min en voiture · 25,6 km par la route");
  await expect(island.locator(".island-list button[aria-pressed='true']")).toHaveCount(1);
  await island.getByRole("button", { name: "Revenir à l’île entière" }).click();
  await expect(island.locator(".island-card")).toHaveCount(0);
});

test("drives the map from the keyboard, and Escape comes back to the island", async ({ page }) => {
  await open(page, 1440, 900, "/en");
  const island = page.locator(".island");
  await island.getByRole("button", { name: "La Soufrière" }).focus();
  await page.keyboard.press("Enter");
  await expect(island.locator(".island-card h3")).toHaveText("La Soufrière");
  // The owner's 50 minutes are for Basse-Terre as a whole: a single place shows its road distance only.
  await expect(island.locator(".island-facts")).toHaveText("82.9 km by road");
  await page.keyboard.press("Escape");
  await expect(island.locator(".island-card")).toHaveCount(0);
});

test("keeps a still picture and the whole list without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr");
  await expect(page.locator(".island-still")).toBeVisible();
  await expect(page.locator(".island-canvas")).toBeHidden();
  await expect(page.locator(".island-list button")).toHaveCount(9);
  await context.close();
});

test("lets the map fill the screen on phones, with the places in one strip at its foot", async ({ page }) => {
  await open(page, 390, 844);
  const [view, list] = [(await page.locator(".island-view").boundingBox())!, (await page.locator(".island-list").boundingBox())!];
  expect(view.width).toBe(390);
  expect(view.height).toBeGreaterThan(700);
  // The strip takes less than a tenth of the map and ends with it.
  expect(list.height).toBeLessThan(view.height / 10);
  expect(Math.round(list.y + list.height)).toBe(Math.round(view.y + view.height));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("dives into the chosen place and tells a characteristic of a named feature", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, 1440, 900);
  const island = page.locator(".island");
  await island.locator(".island-view").scrollIntoViewIfNeeded();
  await expect(island).toHaveAttribute("data-ready", "true", { timeout: 30_000 });
  await island.locator(".island-list").getByRole("button", { name: /La Pointe des Châteaux/ }).click();
  await expect(island.locator(".island-close")).toHaveAttribute("data-ready", "true", { timeout: 30_000 });
  await expect(island.locator(".island-feature")).toHaveCount(7);
  // The altitude of a summit is read on the relief: 43 m at the cross.
  const cross = island.getByRole("button", { name: /Croix du Morne Pavillon · 43 m/ });
  await cross.focus();
  await page.keyboard.press("Enter");
  await expect(cross).toHaveAttribute("aria-expanded", "true");
  await expect(island.locator(".island-fact")).toHaveText(/Depuis 1951, une croix domine la pointe/);
  await island.getByRole("button", { name: "Revenir à l’île entière" }).click();
  await expect(island.locator(".island-close")).toHaveCount(0);
});
