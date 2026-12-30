import { test, expect, type Page } from "@playwright/test";

const columns = (page: Page) => page.locator(".shore .mosaic-column[data-drift]");
const tiles = (page: Page) => page.locator(".shore .mosaic .mosaic-tile");

const transforms = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((list) => list.map((el) => getComputedStyle(el).transform));

// Scrolls until the top of the mosaic sits at this share of the window's height.
const scrollMosaic = (page: Page, ratio: number) =>
  page
    .locator(".mosaic")
    .evaluate((el, share) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight * share, behavior: "instant" }), ratio);

test("keeps the old shutter and story gone", async ({ page }) => {
  await page.goto("/fr");
  await expect(page.locator(".shutter, .shutter-slats, .slats, .story")).toHaveCount(0);
  await expect(page.getByText("On pousse le portail.")).toHaveCount(0);
  await expect(page.getByText("On suit le chemin.")).toHaveCount(0);
});

test("shows a mosaic of nine different beach photos", async ({ page }) => {
  await page.goto("/fr");
  await expect(columns(page)).toHaveCount(3);
  await expect(tiles(page)).toHaveCount(9);
  const files = await tiles(page)
    .locator("img")
    .evaluateAll((list) => list.map((el) => /\/images\/plage\/[\w-]+\.jpg/.exec(decodeURIComponent(el.getAttribute("src")!))?.[0]));
  expect(files).not.toContain(undefined);
  expect(new Set(files).size).toBe(9);
});

test("moves the mosaic columns with the scroll at 1440px", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/fr");
  const offsets = async () => (await transforms(page, ".mosaic-column")).map((value) => (value === "none" ? 0 : Number(value.split(",")[5].replace(")", ""))));
  await scrollMosaic(page, 0.8);
  // The columns are placed only once the script has started.
  await expect.poll(async () => (await offsets()).every((offset) => offset !== 0)).toBe(true);
  const before = await offsets();
  await scrollMosaic(page, -0.2);
  await expect.poll(async () => (await offsets()).every((offset, index) => Math.abs(offset - before[index]) > 5)).toBe(true);
});

test("holds the mosaic still under reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  for (const share of [0.8, -0.2]) {
    await scrollMosaic(page, share);
    await page.waitForTimeout(500);
    expect(new Set(await transforms(page, ".mosaic-column"))).toEqual(new Set(["none"]));
    expect(new Set(await transforms(page, ".mosaic-tile img"))).toEqual(new Set(["none"]));
  }
});

test("shows the whole mosaic without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr");
  await expect(tiles(page)).toHaveCount(9);
  for (const tile of await tiles(page).all()) await expect(tile).toBeVisible();
  await context.close();
});

test("describes the mosaic photos in English", async ({ page }) => {
  await page.goto("/en");
  await expect(tiles(page).locator('img[src*="pieds-hors-de-l-eau"]')).toHaveAttribute("alt", /^Three bathers/);
});

for (const width of [320, 390, 768, 1024]) {
  test(`keeps the mosaic inside the viewport at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/fr");
    await expect(tiles(page)).toHaveCount(9);
    const outside = await tiles(page).evaluateAll((list) =>
      list.map((el) => el.getBoundingClientRect()).filter((box) => box.width === 0 || box.left < 0 || box.right > window.innerWidth),
    );
    expect(outside).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("gives the gîtes an opaque background", async ({ page }) => {
  await page.goto("/fr");
  await expect(page.locator("#gites")).toHaveCSS("background-color", "rgb(255, 255, 255)");
});

test("no longer ships the old beach photo", async ({ request }) => {
  const response = await request.get("/images/plage-sainte-anne.webp");
  expect(response.status()).toBe(404);
});

test("draws each outing's rule as long as the trip", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  const rows = page.locator("ol.around li.around-row");
  await expect(rows).toHaveCount(5);
  const shares = await rows.evaluateAll((list) =>
    list.map((row) => parseFloat(getComputedStyle(row, "::before").width) / row.getBoundingClientRect().width),
  );
  [0, 5, 20, 40, 50].forEach((minutes, index) => expect(Math.abs(shares[index] - minutes / 50)).toBeLessThan(0.01));
});
