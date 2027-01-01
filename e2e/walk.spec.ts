import { test, expect, type Locator, type Page } from "@playwright/test";
import { worstWhiteContrast } from "./contrast";

// The texts of the first and last photographs are the owner's, word for word.
const SENTENCES = [
  "La plage du bourg à Sainte-Anne est la plus belle plage de Guadeloupe : sable blanc fin, eau turquoise protégée par la barrière de corail, cocotiers penchés, petites criques… Après une journée de farniente ou d’exploration de l’île, rentrez admirer les couchers de soleil exceptionnels sur les crêtes de la Basse-Terre, Marie-Galante et l’archipel des Saintes puis laissez-vous bercer par le chant des grenouilles une fois la nuit tombée.",
  "Une eau calme, protégée par la barrière de corail",
  "Partez à la voile ou en kayak depuis la plage",
  "Les restaurants vous attendent sur le sable",
  "Une plage idéale pour les familles et les enfants",
  "Le marché et ses artisans sont à cinq minutes à pied",
  "Et votre porte est à environ 40 mètres de l’eau",
  "Un havre de paix où le rythme des vagues, la douceur des alizés et la magie des couchers de soleil sur la Basse-Terre font de chaque journée un souvenir inoubliable.",
];
const SCREENS = [[1440, 900], [390, 844]] as const;

const journey = (page: Page) => page.locator(".journey");
const stepOf = (page: Page) => journey(page).evaluate((el) => Number((el as HTMLElement).style.getPropertyValue("--step") || 0));
const topOf = (page: Page) => journey(page).evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));
// From the top of the walk, the third section of the page.
const scrollTo = async (page: Page, top: number) => {
  const y = (await topOf(page)) + top;
  await page.evaluate((at) => window.scrollTo({ top: at, behavior: "instant" }), y);
};
// The whole text of a step, its paragraphs parted by a space.
const textOf = (sentence: Locator) => sentence.locator("p:not(.label)").evaluateAll((all) => all.map((line) => line.textContent).join(" "));

const open = async (page: Page, [width, height]: readonly [number, number], path = "/fr") => {
  await page.setViewportSize({ width, height });
  await page.goto(path);
  await expect(page.locator("html")).not.toHaveAttribute("data-hero-intro", /.+/, { timeout: 3_000 });
};

for (const size of SCREENS) {
  const [width, height] = size;

  test(`stops on each of the eight steps, with its whole sentence, at ${width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    await open(page, size);
    for (let index = 0; index <= 7; index++) {
      // Left off-centre on purpose: the scene settles on the step all the same.
      await scrollTo(page, Math.min(index + 0.2, 7) * height);
      await expect.poll(() => stepOf(page), { timeout: 20_000 }).toBe(index);
      // The stage has not left the screen.
      expect(await page.locator(".journey-stage").boundingBox()).toEqual({ x: 0, y: 0, width, height });
      await expect(page.locator(".journey-rail [aria-current='step']")).toHaveAttribute("href", `#etape-${index}`);
      const marker = (await page.locator(".journey-marker").boundingBox())!;
      const stop = (await page.locator(".journey-rail a").nth(index).boundingBox())!;
      expect(Math.abs(marker.y + marker.height / 2 - stop.y - stop.height / 2)).toBeLessThan(1);

      const plates = await page.locator(".journey-sentence").evaluateAll((all) => all.map((plate) => Number(getComputedStyle(plate).opacity)));
      expect(plates).toEqual(SENTENCES.map((_, at) => (at === index ? 1 : 0)));
      const words = page.locator(".journey-sentence").nth(index);
      expect(await textOf(words)).toBe(SENTENCES[index]);
      const box = (await words.boundingBox())!;
      const rail = (await page.locator(".journey-rail").boundingBox())!;
      // Whole on the screen, under the white bar of the header, clear of the path.
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(56);
      expect(box.y + box.height).toBeLessThanOrEqual(height);
      expect(box.x + box.width <= rail.x || box.y >= rail.y + rail.height).toBe(true);
      // Only the photograph in the sight of the camera is drawn, and it is a picture, not a blank canvas.
      await expect(journey(page)).toHaveAttribute("data-canvas", "ready");
      await expect(journey(page)).toHaveAttribute("data-drawn", String(index));
      const shot = await page.screenshot({ clip: { x: 0, y: 90, width: width - 60, height: 120 } });
      expect(shot.length).toBeGreaterThan(4_000);
    }
  });
}

test("never walks faster than half a step a second, nor skips a photograph, on a jump to the end", async ({ page }) => {
  test.setTimeout(60_000);
  await open(page, SCREENS[0]);
  await scrollTo(page, 0);
  await expect(journey(page)).toHaveAttribute("data-canvas", "ready", { timeout: 15_000 });
  await page.evaluate(() => {
    const element = document.querySelector<HTMLElement>(".journey")!;
    const samples: [number, number, string][] = [];
    const sample = (now: number) => {
      samples.push([now, Number(element.style.getPropertyValue("--step") || 0), element.dataset.drawn ?? ""]);
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
    Object.assign(window, { samples });
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY + 7 * window.innerHeight, behavior: "instant" });
  });
  await expect.poll(() => stepOf(page), { timeout: 40_000 }).toBe(7);
  const samples = await page.evaluate(() => (window as unknown as { samples: [number, number, string][] }).samples);
  const at = (step: number) => samples.find((entry) => entry[1] >= step)![0];
  for (let index = 1; index <= 7; index++) expect(at(index - 0.01) - at(index - 0.99)).toBeGreaterThanOrEqual(1_900);
  expect(new Set(samples.flatMap((entry) => entry[2].split(" ").filter(Boolean)))).toEqual(new Set(["0", "1", "2", "3", "4", "5", "6", "7"]));
  samples.forEach((entry) => expect(entry[2].split(" ").length).toBeLessThanOrEqual(2));
});

test("takes the visitor to a step from the path, with the mouse and the keyboard", async ({ page }) => {
  await open(page, SCREENS[0]);
  await scrollTo(page, 0);
  const top = await topOf(page);
  const stops = page.getByRole("navigation", { name: "Les étapes, du lagon à la maison" }).getByRole("link");
  await expect(stops).toHaveText(["Le lagon", "La baignade", "Les activités nautiques", "Les restaurants", "La plage", "Le marché", "La maison", "Le couchant"]);
  for (const box of await stops.evaluateAll((all) => all.map((stop) => stop.getBoundingClientRect().toJSON()))) {
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24);
  }
  await stops.nth(1).hover();
  await expect(stops.nth(1).locator(".journey-name")).toHaveCSS("opacity", "1");
  await stops.nth(1).click();
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY)), { timeout: 10_000 }).toBe(top + 900);
  await expect.poll(() => stepOf(page), { timeout: 15_000 }).toBe(1);
  await stops.nth(0).focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => stepOf(page), { timeout: 15_000 }).toBe(0);
});

for (const size of SCREENS) {
  test(`keeps the white sentences readable on every photograph at ${size[0]}px`, async ({ page }) => {
    test.setTimeout(60_000);
    await open(page, size);
    for (let index = 0; index <= 7; index++) {
      await scrollTo(page, index * size[1]);
      await expect.poll(() => stepOf(page), { timeout: 15_000 }).toBe(index);
      const lines = page.locator(".journey-sentence").nth(index).locator("> *");
      // The sentences in capitals are large text, the labels and the owner's texts are not.
      for (const line of await lines.all()) {
        const minimum = (await line.evaluate((element) => element.matches(".title-type"))) ? 3 : 4.5;
        await expect(line).toHaveCSS("color", "rgb(255, 255, 255)");
        await line.evaluate((element) => (element.style.color = "transparent"));
        const clip = await line.evaluate((element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          const { x, y, width, height } = range.getBoundingClientRect();
          return { x, y, width, height };
        });
        const shot = await page.screenshot({ clip });
        await line.evaluate((element) => (element.style.color = ""));
        expect.soft(await worstWhiteContrast(page, shot), `step ${index}`).toBeGreaterThanOrEqual(minimum);
      }
    }
  });
}

test("follows the wheel, smoothed by Lenis, and never traps it", async ({ page }) => {
  await open(page, SCREENS[0]);
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await page.mouse.move(700, 500);
  const end = (await topOf(page)) + 8 * 900;
  // Down to a few hundred pixels past the walk, still on the photograph that follows it.
  for (let index = 0; index < Math.ceil((end + 100) / 400); index++) await page.mouse.wheel(0, 400);
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 10_000 }).toBeGreaterThan(end);
  await expect(page.locator(".beach")).toBeInViewport();
});

test("loads nothing of the walk before the visitor comes near", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (request) => asked.push(decodeURIComponent(request.url())));
  await open(page, SCREENS[1]);
  await page.waitForLoadState("networkidle");
  // The first lines of the page are read: still far from the walk.
  await page.mouse.move(100, 300);
  await page.evaluate(() => window.scrollTo({ top: 40, behavior: "instant" }));
  await page.waitForTimeout(500);
  expect(asked.filter((url) => url.includes("/images/sainte-anne/"))).toEqual([]);
  await scrollTo(page, -300);
  await expect.poll(() => asked.some((url) => url.includes("/images/sainte-anne/lagon"))).toBe(true);
});

for (const [width, height, count] of [[1440, 900, 9], [390, 844, 6], [820, 1180, 6], [844, 390, 9]]) {
  test(`opens on a mosaic of the beach, without a hole, at ${width}x${height}`, async ({ page }) => {
    await open(page, [width, height]);
    await scrollTo(page, 0);
    await expect(journey(page)).toHaveAttribute("data-canvas", "ready", { timeout: 15_000 });
    const tiles = await page.locator(".journey-tile").evaluateAll((all) => all.map((tile) => tile.getBoundingClientRect().toJSON()).filter((box) => box.width > 0));
    expect(tiles).toHaveLength(count);
    // The pictures and their joints cover the whole screen.
    const covered = tiles.reduce((sum, box) => sum + (box.width + 6) * (box.height + 6), 0);
    expect(covered / ((width + 6) * (height + 6))).toBeCloseTo(1, 2);
    // The owner's text stays on the picture of the middle.
    const words = (await page.locator(".journey-sentence").first().boundingBox())!;
    expect(words.y).toBeGreaterThanOrEqual(tiles[0].y);
    expect(words.y + words.height).toBeLessThanOrEqual(tiles[0].y + tiles[0].height);
  });
}

test("lays the mosaic out again when the screen turns", async ({ page }) => {
  await open(page, SCREENS[1]);
  await scrollTo(page, 0);
  await expect(journey(page)).toHaveAttribute("data-canvas", "ready", { timeout: 15_000 });
  await page.setViewportSize({ width: 844, height: 390 });
  await scrollTo(page, 0);
  await page.waitForTimeout(2_500);
  // The canvas shows what the page laid out: same picture with the scene and without it.
  const clip = { x: 0, y: 300, width: 600, height: 90 };
  const scene = await page.screenshot({ clip });
  await page.addStyleTag({ content: ".journey-canvas { visibility: hidden !important } .journey-photo { visibility: visible !important }" });
  const layout = await page.screenshot({ clip });
  const gap = await page.evaluate(async (shots) => {
    const [a, b] = await Promise.all(shots.map(async (shot) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${shot}`)).blob());
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")!;
      context.drawImage(bitmap, 0, 0);
      return context.getImageData(0, 0, bitmap.width, bitmap.height).data;
    }));
    return a.reduce((sum, value, index) => sum + Math.abs(value - b[index]), 0) / a.length;
  }, [scene.toString("base64"), layout.toString("base64")]);
  expect(gap).toBeLessThan(8);
});

test("fades the photographs into one another without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await open(page, SCREENS[0]);
  await scrollTo(page, 900);
  await expect.poll(() => stepOf(page), { timeout: 15_000 }).toBe(1);
  await expect(journey(page)).not.toHaveAttribute("data-canvas", /.+/);
  const photo = page.locator(".journey-photo").nth(1);
  await expect(photo).toBeVisible();
  await expect(photo).toHaveCSS("opacity", "1");
});

for (const mode of ["reduced motion", "no JavaScript"] as const) {
  test(`lays the steps one under the other with ${mode}`, async ({ browser }) => {
    const context = await browser.newContext(mode === "no JavaScript" ? { javaScriptEnabled: false } : { reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("http://localhost:3000/fr");
    await expect(page.locator(".journey-rail")).toBeHidden();
    for (const [index, sentence] of SENTENCES.entries()) {
      const words = page.locator(".journey-sentence").nth(index);
      await expect(words).toBeVisible();
      expect(await textOf(words)).toBe(sentence);
      for (const image of await page.locator(".journey-photo").nth(index).locator("img").all()) await expect(image).toHaveAttribute("alt", /.{20,}/);
    }
    const tops = await page.locator(".journey-photo").evaluateAll((all) => all.map((photo) => photo.getBoundingClientRect().top));
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
    await context.close();
  });
}

test("is translated", async ({ page }) => {
  await open(page, SCREENS[0], "/en");
  await expect(page.getByRole("navigation", { name: "The steps, from the lagoon to the house" })).toBeVisible();
  await expect(page.locator(".journey-sentence p").last()).toHaveText(/^A haven of peace where the rhythm of the waves/);
});
