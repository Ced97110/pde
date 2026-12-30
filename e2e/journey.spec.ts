import { test, expect, type Page } from "@playwright/test";
import { distances } from "../content/distances";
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

test("indents each place by one percent per minute", async ({ page }) => {
  await open(page, 1440, 900);
  const scale = (await page.locator(".distance-scale").boundingBox())!;
  const rows = page.locator(".distance-row");
  await expect(rows).toHaveCount(distances.length);
  for (const [index, { minutes }] of distances.entries()) {
    const row = (await rows.nth(index).boundingBox())!;
    expect(Math.abs(row.x - scale.x - (scale.width * minutes) / 100)).toBeLessThan(1);
  }
});

test("lines the places up without indent on phones", async ({ page }) => {
  await open(page, 390, 844);
  const lefts = await page.locator(".distance-row").evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().left));
  expect(new Set(lefts)).toEqual(new Set([16]));
});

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
