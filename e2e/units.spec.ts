import { test, expect, type Locator, type Page } from "@playwright/test";

const cards = (page: Page) => page.locator("#gites .unit-card");
const frame = (card: Locator) => card.locator(".scale-photo");
const media = (card: Locator) => card.locator(".scale-photo > img");
const frames = (page: Page) => Promise.all([0, 1, 2].map(async (index) => (await frame(cards(page).nth(index)).boundingBox())!));
// A photo's side follows the square root of the floor area: 70, 35 and 20 m².
const SCALES = [1, Math.sqrt(35 / 70), Math.sqrt(20 / 70)];

test.describe("layout at 1440px", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr");
  });

  test("centres the title over the note about the scale", async ({ page }) => {
    const title = page.locator("#gites h2");
    await expect(title).toHaveText("Trois gîtes, une plage");
    await expect(title).toHaveCSS("text-align", "center");
    const words = await title.locator(".reveal-word").evaluateAll((spans) => spans.map((span) => span.getBoundingClientRect()));
    const middle = (words[0].left + words.at(-1)!.right) / 2;
    expect(Math.abs(middle - 720)).toBeLessThan(2);
    await expect(page.locator("#gites > p")).toHaveText("Chaque photo est à l'échelle de son gîte.");
  });

  test("draws each photo to the scale of its gîte", async ({ page }) => {
    await expect(cards(page)).toHaveCount(3);
    const boxes = await frames(page);
    boxes.forEach((box, index) => {
      expect(Math.abs(box.width / boxes[0].width / SCALES[index] - 1)).toBeLessThan(0.02);
      expect(Math.abs(box.width / box.height - 4 / 5)).toBeLessThan(0.01);
    });
  });

  test("stands the three photos side by side on the same line", async ({ page }) => {
    const boxes = await frames(page);
    for (const [index, box] of boxes.entries()) {
      expect(Math.abs(box.y + box.height - (boxes[0].y + boxes[0].height))).toBeLessThanOrEqual(1);
      if (index > 0) expect(box.x).toBeGreaterThan(boxes[index - 1].x + boxes[index - 1].width);
    }
  });

  test("serves images sharp enough for the crop", async ({ page }) => {
    for (const index of [0, 1, 2]) {
      const image = media(cards(page).nth(index));
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalHeight > 0)).toBe(true);
      // naturalWidth is density-corrected with a srcset, so decode the served file to read its real pixels.
      const { served, rendered } = await image.evaluate(async (el: HTMLImageElement) => {
        const probe = new Image();
        probe.src = el.currentSrc;
        await probe.decode();
        const box = el.getBoundingClientRect();
        const cover = Math.max(box.width / probe.naturalWidth, box.height / probe.naturalHeight);
        return { served: probe.naturalHeight, rendered: probe.naturalHeight * cover };
      });
      // Maracudja's source tops out at 800px high for a 988px image: 20% tolerance until the original arrives.
      expect(served).toBeGreaterThanOrEqual(rendered * 0.8);
    }
  });
});

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`holds the images still in their frames under reduced motion at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr");
    const card = cards(page).first();
    for (const offset of [-500, 0, 300]) {
      await card.evaluate((el, by) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + by, behavior: "instant" }), offset);
      await page.waitForTimeout(200);
      const [outer, inner] = await Promise.all([frame(card).boundingBox(), media(card).boundingBox()]);
      expect(inner).toEqual(outer);
    }
  });
}

test("stacks the photos on phones, keeping their scale as a share of the column", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  const boxes = await frames(page);
  boxes.forEach((box, index) => {
    expect(box.x).toBe(16);
    expect(Math.abs(box.width - 358 * SCALES[index])).toBeLessThan(1);
    if (index > 0) expect(box.y).toBeGreaterThan(boxes[index - 1].y + boxes[index - 1].height);
  });
});

const HOVER_PHOTOS = ["2026-10-14-28", "2026-10-14-49", "2026-10-14-42"];

test.describe("second photo", () => {
  const altOpacity = (card: Locator) => card.locator(".unit-card-alt").evaluate((el) => getComputedStyle(el).opacity);

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/fr");
  });

  for (const [index, photo] of HOVER_PHOTOS.entries()) {
    test(`fades to another photo of gîte ${index + 1} on hover, and back`, async ({ page }) => {
      const card = cards(page).nth(index);
      await card.scrollIntoViewIfNeeded();
      await expect(card.locator(".unit-card-alt img")).toHaveAttribute("src", new RegExp(photo));
      expect(await altOpacity(card)).toBe("0");
      await card.hover();
      await expect.poll(() => altOpacity(card)).toBe("1");
      await page.mouse.move(0, 0);
      await expect.poll(() => altOpacity(card)).toBe("0");
    });
  }

  test("shows it on keyboard focus too", async ({ page }) => {
    const card = cards(page).first();
    await card.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(card).toBeFocused();
    await expect.poll(() => altOpacity(card)).toBe("1");
  });

  test("is not loaded on touch screens", async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.emulateMedia({ reducedMotion: "reduce" });
    const requested: string[] = [];
    page.on("request", (request) => requested.push(request.url()));
    await page.goto("http://localhost:3000/fr");
    await cards(page).nth(2).scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await expect(cards(page).first().locator(".unit-card-alt")).toBeHidden();
    HOVER_PHOTOS.forEach((photo) => expect(requested.filter((url) => url.includes(photo))).toEqual([]));
    await context.close();
  });

  test("stays out of the gîte pages", async ({ page }) => {
    await page.goto("/fr/gites/sapotille");
    await expect(page.locator(".unit-card-alt")).toHaveCount(0);
  });
});

test("captions each photo below it: area, name, price and arrow", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  const gites = [["70 m²", "Sapotille", "sapotille"], ["35 m²", "Maracudja", "maracudja"], ["20 m²", "Carambole", "carambole"]];
  for (const [index, [area, name, slug]] of gites.entries()) {
    const card = cards(page).nth(index);
    await expect(card).toHaveAttribute("href", `/fr/gites/${slug}`);
    await expect(card.locator(".scale-area")).toHaveText(area);
    await expect(card.locator("h3")).toHaveText(name);
    await expect(card).toContainText(/Dès \d+ € \/ semaine/);
    await expect(card.locator(".unit-card-cue svg")).toBeVisible();
    await expect(card.locator(".unit-card-cue")).toHaveText("");
    const photo = (await frame(card).boundingBox())!;
    expect((await card.locator(".scale-caption").boundingBox())!.y).toBeGreaterThanOrEqual(photo.y + photo.height);
  }
});

test("slides the arrow towards the page on hover", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/fr/gites/sapotille");
  const card = page.locator(".unit-card").first();
  const arrow = card.locator(".unit-card-cue svg");
  await card.scrollIntoViewIfNeeded();
  const before = (await arrow.boundingBox())!.x;
  await card.hover();
  await expect.poll(async () => (await arrow.boundingBox())!.x - before).toBeGreaterThan(3);
});

test("puts the arrow under each photo of the other gîtes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/fr/gites/sapotille", "/en/gites/sapotille"]) {
    await page.goto(route);
    const card = page.locator(".unit-card").first();
    await expect(card.locator(".unit-card-cue svg")).toBeVisible();
    await expect(page.getByText(/Voir le gîte|View the gîte/)).toHaveCount(0);
    const photo = (await card.locator(".unit-card-frame").boundingBox())!;
    expect((await card.locator(".unit-card-cue").boundingBox())!.y).toBeGreaterThanOrEqual(photo.y + photo.height);
  }
});

test("keeps the price and details on the gîte pages", async ({ page }) => {
  await page.goto("/fr/gites/sapotille");
  const card = page.locator(".unit-card").first();
  await expect(card).toContainText("Dès");
  await expect(card).toContainText("m²");
});

test("opens the gîte from its card", async ({ page }) => {
  await page.goto("/fr#gites");
  await cards(page).nth(2).click();
  await expect(page).toHaveURL(/\/fr\/gites\/carambole$/);
});

test("stays complete without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr");
  await expect(cards(page)).toHaveCount(3);
  await expect(cards(page).nth(0).locator("h3")).toHaveText("Sapotille");
  await context.close();
});

for (const [route, selector] of [
  ["/fr", "#gites .unit-card"],
  ["/en", "#gites .unit-card"],
  ["/fr/gites/sapotille", ".unit-card"],
] as const) {
  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`keeps the card text inside its card on ${route} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route);
      const overflow = await page.locator(selector).evaluateAll((list) =>
        list.flatMap((card) => {
          const limit = card.getBoundingClientRect().right;
          return [...card.querySelectorAll("h3, p")]
            .filter((el) => el.getBoundingClientRect().right > limit + 0.5)
            .map((el) => el.textContent);
        }),
      );
      expect(overflow).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  }
}

test.describe("section title", () => {
  const words = (page: Page) => page.locator("#gites h2 .reveal-word");
  const opacities = (page: Page) =>
    words(page).evaluateAll((list) => list.map((word) => Number(getComputedStyle(word).opacity)));
  const scrollTitle = async (page: Page, viewportRatio: number) => {
    const top = await page.locator("#gites h2").evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top - 900 * viewportRatio);
    await page.waitForTimeout(500);
  };

  test("reveals word by word with the scroll, like the manifesto", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/fr");
    await expect(words(page)).toHaveCount(4);
    await expect(page.locator("#gites h2")).toHaveText("Trois gîtes, une plage");
    // The words are dimmed only once the script has started.
    await expect(words(page).first()).toHaveCSS("opacity", "0.12");

    await scrollTitle(page, 0.98);
    (await opacities(page)).forEach((opacity) => expect(opacity).toBeLessThan(0.2));

    await scrollTitle(page, 0.7);
    const midway = await opacities(page);
    expect(midway[0]).toBe(1);
    expect(midway[3]).toBeLessThan(0.2);

    await scrollTitle(page, 0.4);
    expect(new Set(await opacities(page))).toEqual(new Set([1]));
  });

  test("stays fully visible under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr");
    expect(new Set(await opacities(page))).toEqual(new Set([1]));
  });

  test("stays fully visible without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("http://localhost:3000/fr");
    await expect(words(page).first()).toHaveCSS("opacity", "1");
    await context.close();
  });
});
