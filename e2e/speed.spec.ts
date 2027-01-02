import { gzipSync } from "node:zlib";
import { test, expect, type Page } from "@playwright/test";

const PHONE = { width: 390, height: 844 };

// The photographs asked for, by file name, in order.
const photosOf = (page: Page) => {
  const photos: string[] = [];
  page.on("request", (request) => {
    const source = new URL(request.url()).searchParams.get("url");
    if (source) photos.push(source.split("/").pop()!);
  });
  return photos;
};

test("asks for nothing but the hero and the first picture of the story until the page has loaded", async ({ page }) => {
  await page.setViewportSize(PHONE);
  const photos = photosOf(page);
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/cocotier-seul-ciel/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/fr", { waitUntil: "commit" });
  await expect(page.locator(".walk-stage")).toHaveAttribute("data-live", "");
  await page.waitForTimeout(1500);
  expect([...new Set(photos)].sort()).toEqual(["cocotier-seul-ciel.jpg", "vue-balcon.jpg"]);
  release();
  // Then the rest of the story comes by itself, before any scroll.
  for (const photo of ["allee-plage.jpg", "baignade.jpg", "nautique.jpg", "restaurants.jpg", "marche-plage.jpg", "bourg-boulevard.jpg", "coucher-soleil.jpg"]) {
    await expect.poll(() => photos).toContain(photo);
  }
});

test("loads the photos of the closed menu after the page, ahead of the click", async ({ page }) => {
  const photos = photosOf(page);
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  // The logo of the header is part of the page: held back, it holds back the end of the loading.
  await page.route(/logo-eaux-bleues\.svg/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/fr/tarifs", { waitUntil: "commit" });
  await expect(page.locator(".menu-trigger")).toBeVisible();
  await page.waitForTimeout(1500);
  expect(photos).toEqual([]);
  release();
  await expect.poll(() => new Set(photos).size).toBe(3);
});

// The scripts a page needs for itself, compressed. Next then fetches the home page ahead of a click on the logo: not counted.
// React and Next alone make about 130 kB; an animation library would add 50.
for (const [route, limit] of [["/fr/tarifs", 160], ["/fr/reservation", 170]] as const) {
  test(`keeps the scripts of ${route} under ${limit} kB`, async ({ request }) => {
    const html = await (await request.get(route)).text();
    const scripts = [...html.matchAll(/<script src="([^"]+)"([^>]*)>/g)].filter(([, , rest]) => !rest.includes("noModule"));
    expect(scripts.length).toBeGreaterThan(3);
    const bodies = await Promise.all(scripts.map(async ([, source]) => (await request.get(source)).body()));
    const weight = bodies.reduce((sum, body) => sum + gzipSync(body).length, 0) / 1024;
    expect(weight).toBeLessThan(limit);
  });
}

test("gives the photograph of the hero priority over everything but the styles", async ({ page }) => {
  await page.goto("/fr");
  await expect(page.locator(".hero-media img")).toHaveAttribute("fetchpriority", "high");
});

test("lets a returning visitor keep the pictures for a month", async ({ request }) => {
  for (const file of ["/map/terrain.avif", "/brand/logo-eaux-bleues.svg", "/_next/image?url=%2Fimages%2Fresidence%2Fvue-balcon.jpg&w=1920&q=75"]) {
    expect((await request.get(file)).headers()["cache-control"], file).toContain("max-age=2592000");
  }
});
