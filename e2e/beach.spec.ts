import { test, expect, type Page } from "@playwright/test";

const section = (page: Page) => page.locator(".beach");
const units = (page: Page) => page.locator("#gites");

const translateY = (page: Page) =>
  page.locator(".beach-media").evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42);

// Scrolls to a number of screens past the point where the photo reaches the top of the window.
const scrollStage = async (page: Page, screens: number) => {
  const top = await page.locator(".beach-stage").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const height = page.viewportSize()!.height;
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top + height * screens);
  await page.waitForTimeout(300);
};

test("removes the shutter and the WebGL story", async ({ page }) => {
  await page.goto("/fr");
  await expect(page.locator(".shutter, .shutter-slats, .slats, .story")).toHaveCount(0);
  await expect(page.getByText("On pousse le portail.")).toHaveCount(0);
  await expect(page.getByText("On suit le chemin.")).toHaveCount(0);
});

test.describe("layout at 1440px", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr");
  });

  test("sits between the lagoon and the gîtes", async ({ page }) => {
    const order = await page.evaluate(() => {
      const stage = document.querySelector(".beach")?.parentElement;
      return [stage?.previousElementSibling?.classList.contains("lagoon"), stage?.nextElementSibling?.id];
    });
    expect(order).toEqual([true, "gites"]);
  });

  test("fills the screen with the single beach photo", async ({ page }) => {
    await scrollStage(page, 0);
    expect(await section(page).boundingBox()).toMatchObject({ x: 0, y: 0, width: 1440, height: 900 });
    const images = section(page).locator("img");
    await expect(images).toHaveCount(1);
    await expect(images).toHaveAttribute("src", /pieds-hors-de-l-eau/);
    await expect(images).toHaveAttribute("alt", /^Trois baigneurs/);
  });

  test("sets its one caption in ink, straight on the sky", async ({ page }) => {
    await scrollStage(page, 0);
    const caption = section(page).locator("p");
    await expect(caption).toHaveText("Les pieds dans l’eau. Ou presque.");
    await expect(caption).toHaveCSS("color", "rgb(6, 42, 44)");
    await expect(caption).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    const header = (await page.locator("body > header").boundingBox())!;
    expect((await caption.boundingBox())!.y).toBeGreaterThanOrEqual(header.height);
  });
});

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test.describe(`covered by the next section at ${width}px`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/fr");
    });

    test("shows the whole photo for a moment, then lets the gîtes cover it", async ({ page }) => {
      await scrollStage(page, 0);
      expect(Math.round((await section(page).boundingBox())!.y)).toBe(0);
      expect(Math.round((await units(page).boundingBox())!.y)).toBeGreaterThanOrEqual(height);
      await scrollStage(page, 0.5);
      expect(Math.round((await section(page).boundingBox())!.y)).toBe(0);
      expect(Math.abs((await units(page).boundingBox())!.y - height / 2)).toBeLessThanOrEqual(1);
      await scrollStage(page, 1.5);
      expect(Math.round((await units(page).boundingBox())!.y)).toBeLessThanOrEqual(0);
    });

    test("keeps the photo itself still throughout", async ({ page }) => {
      for (const screens of [-0.5, 0.25, 0.75]) {
        await scrollStage(page, screens);
        expect(await translateY(page)).toBe(0);
      }
    });

    test("never uncovers the bottom of the frame", async ({ page }) => {
      await scrollStage(page, 0);
      const photo = (await page.locator(".beach-media").boundingBox())!;
      expect(photo.y + photo.height).toBeGreaterThanOrEqual(height - 1);
    });

    test("stays behind the gîtes only, and never shows under the next sections", async ({ page }) => {
      await page.locator(".host").evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" }));
      await page.waitForTimeout(300);
      const beach = (await section(page).boundingBox())!;
      expect(beach.y + beach.height).toBeLessThanOrEqual(0);
    });
  });
}

test("gives the lagoon and the gîtes an opaque background", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  await expect(units(page)).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator(".lagoon")).toHaveCSS("background-color", "rgb(11, 58, 61)");
});

test("no longer ships the old beach photo", async ({ request }) => {
  const response = await request.get("/images/plage-sainte-anne.webp");
  expect(response.status()).toBe(404);
});

test("is translated", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await expect(section(page).locator("img")).toHaveAttribute("alt", /^Three bathers/);
});

test("stays complete without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr");
  await expect(section(page).locator("img")).toHaveCount(1);
  await expect(section(page).locator("p")).toBeVisible();
  await context.close();
});

for (const width of [320, 390, 768, 1024]) {
  test(`stays inside the viewport at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr");
    expect((await section(page).boundingBox())!.width).toBe(width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

// Where the horizon falls on each file of the frieze, as a share of its height.
const HORIZONS = [0.724, 0.694, 0.698, 0.682];

for (const [width, count] of [[1440, 4], [768, 4], [390, 2]]) {
  test(`lines up the horizons of the ${count} beach photos at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr");
    const panes = page.locator(".hero-pane").filter({ visible: true });
    await expect(panes).toHaveCount(count);
    const lines = await panes.evaluateAll(
      (list, horizons) =>
        list.map((pane, index) => {
          const frame = pane.getBoundingClientRect();
          const photo = pane.querySelector(".hero-photo")!.getBoundingClientRect();
          return { horizon: photo.top + photo.height * horizons[index] - frame.top, covers: photo.top <= frame.top && photo.bottom >= frame.bottom };
        }),
      HORIZONS,
    );
    for (const line of lines) {
      expect(Math.abs(line.horizon - lines[0].horizon)).toBeLessThanOrEqual(1);
      expect(line.covers).toBe(true);
    }
  });
}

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
