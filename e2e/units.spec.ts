import { test, expect, type Locator, type Page } from "@playwright/test";

const cards = (page: Page) => page.locator(".units-grid .unit-card");
const frame = (card: Locator) => card.locator(".unit-card-frame");
test.describe("layout at 1440px", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr/gites");
  });

  test("opens on the name of the page, and ends on the booking", async ({ page }) => {
    await expect(page).toHaveTitle(/^Nos trois appartements/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nos appartements");
    await expect(page.locator("main .book-cta").getByRole("link", { name: "Réserver" })).toHaveAttribute("href", "/fr/reservation");
  });

  test("sets three equal cards side by side, whole on the first screen", async ({ page }) => {
    await expect(cards(page)).toHaveCount(3);
    const photos = await Promise.all([0, 1, 2].map(async (index) => (await frame(cards(page).nth(index)).boundingBox())!));
    for (const photo of photos) {
      expect(Math.round(photo.width)).toBe(440);
      // The shape of the photographs themselves: nothing is cut.
      expect(photo.width / photo.height).toBeCloseTo(1.5, 1);
      expect(photo.y).toBe(photos[0].y);
    }
    expect(Math.round(photos[1].x - photos[0].x - photos[0].width)).toBe(12);
    for (const index of [0, 1, 2]) {
      const card = (await cards(page).nth(index).boundingBox())!;
      expect(card.y + card.height).toBeLessThanOrEqual(900);
    }
  });

  test("tells under each photo where it is, its size and its price", async ({ page }) => {
    const facts = [
      ["Sapotille", "Rez-de-chaussée, face à la mer", "70 m² · 4 personnes", "Dès 440 € / semaine"],
      ["Maracudja", "Appartement T2, face à la mer", "35 m² · 4 personnes", "Dès 440 € / semaine"],
      ["Carambole", "1er étage, terrasse côté jardin", "20 m² · 2 personnes", "Dès 330 € / semaine"],
    ];
    for (const [index, lines] of facts.entries()) {
      await expect(cards(page).nth(index).locator("h2, p")).toHaveText(lines);
    }
  });

  test("serves images sharp enough for the crop", async ({ page }) => {
    for (const index of [0, 1, 2]) {
      const image = cards(page).nth(index).locator(".unit-card-frame > img");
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

test("stacks the cards on phones, each photo whole above its text", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr/gites");
  const boxes = await Promise.all([0, 1, 2].map(async (index) => (await frame(cards(page).nth(index)).boundingBox())!));
  boxes.forEach((box) => expect(box).toMatchObject({ x: 16, width: 358 }));
  expect(boxes[1].y).toBeGreaterThan(boxes[0].y + boxes[0].height);
  const name = (await cards(page).first().locator("h2").boundingBox())!;
  expect(name.y).toBeGreaterThan(boxes[0].y + boxes[0].height);
});

test("sets each text beside its photo on a tablet", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto("/fr/gites");
  const photo = (await frame(cards(page).first()).boundingBox())!;
  const name = (await cards(page).first().locator("h2").boundingBox())!;
  expect(name.x).toBeGreaterThan(photo.x + photo.width);
  expect(name.y).toBeLessThan(photo.y + photo.height);
});

const HOVER_PHOTOS = ["2026-10-14-28", "2026-10-14-49", "2026-10-14-42"];

test.describe("second photo", () => {
  const altOpacity = (card: Locator) => card.locator(".unit-card-alt").evaluate((el) => getComputedStyle(el).opacity);

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/fr/gites");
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
    await page.goto("http://localhost:3000/fr/gites");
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
  await page.goto("/fr/gites");
  await cards(page).nth(2).click();
  await expect(page).toHaveURL(/\/fr\/gites\/carambole$/);
});

test("stays complete without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr/gites");
  await expect(cards(page)).toHaveCount(3);
  await expect(cards(page).nth(0).locator("h2")).toHaveText("Sapotille");
  await context.close();
});

for (const [route, selector] of [
  ["/fr/gites", ".units-grid .unit-card"],
  ["/en/gites", ".units-grid .unit-card"],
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
          return [...card.querySelectorAll("h2, h3, p")]
            .filter((el) => el.getBoundingClientRect().right > limit + 0.5)
            .map((el) => el.textContent);
        }),
      );
      expect(overflow).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  }
}
