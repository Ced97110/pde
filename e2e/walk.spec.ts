import { test, expect, type Page } from "@playwright/test";
import { worstWhiteContrast } from "./contrast";

// The walk is parked: no page shows it until the owner picks its new place (_ref/STATUS.md).
test.skip(true, "the walk is not on the site for now");

const SENTENCES = [
  "Une eau calme, protégée par la barrière de corail",
  "Les restaurants vous attendent sur le sable",
  "Une plage idéale pour les familles et les enfants",
  "Le marché et ses artisans sont à cinq minutes à pied",
  "Et votre porte est à environ 40 mètres de l’eau",
  "Demain, vous vous baignez au lever du soleil",
];
const SCREENS = [[1440, 900], [390, 844]] as const;

const journey = (page: Page) => page.locator(".journey");
const stepOf = (page: Page) => journey(page).evaluate((el) => Number((el as HTMLElement).style.getPropertyValue("--step") || 0));
const scrollTo = (page: Page, top: number) => page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);

const open = async (page: Page, [width, height]: readonly [number, number], path = "/fr") => {
  await page.setViewportSize({ width, height });
  await page.goto(path);
  await expect(page.locator("html")).not.toHaveAttribute("data-hero-intro", /.+/, { timeout: 3_000 });
};

for (const size of SCREENS) {
  const [width, height] = size;

  test(`stops on each of the seven steps, with its whole sentence, at ${width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    await open(page, size);
    for (let index = 0; index <= 6; index++) {
      // Left off-centre on purpose: the scene settles on the step all the same.
      await scrollTo(page, Math.min(index + 0.2, 6) * height);
      await expect.poll(() => stepOf(page), { timeout: 20_000 }).toBe(index);
      // The stage has not left the screen.
      expect(await page.locator(".journey-stage").boundingBox()).toEqual({ x: 0, y: 80, width, height: height - 80 });
      await expect(page.locator(".journey-rail [aria-current='step']")).toHaveAttribute("href", `#etape-${index}`);
      const marker = (await page.locator(".journey-marker").boundingBox())!;
      const stop = (await page.locator(".journey-rail a").nth(index).boundingBox())!;
      expect(Math.abs(marker.y + marker.height / 2 - stop.y - stop.height / 2)).toBeLessThan(1);

      const plates = await page.locator(".journey-sentence").evaluateAll((all) => all.map((plate) => Number(getComputedStyle(plate).opacity)));
      expect(plates).toEqual(SENTENCES.map((_, at) => (at === index - 1 ? 1 : 0)));
      if (index > 0) {
        const plate = page.locator(".journey-sentence").nth(index - 1);
        await expect(plate.locator("p").last()).toHaveText(SENTENCES[index - 1]);
        const box = (await plate.boundingBox())!;
        const button = (await page.locator(".hero-book").boundingBox())!;
        const rail = (await page.locator(".journey-rail").boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.y + box.height).toBeLessThan(button.y);
        expect(box.x + box.width <= rail.x || box.y >= rail.y + rail.height).toBe(true);
        expect(button.y + button.height).toBeLessThanOrEqual(height);
      }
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
  await page.mouse.move(200, 300);
  await page.evaluate(() => {
    const element = document.querySelector<HTMLElement>(".journey")!;
    const samples: [number, number, string][] = [];
    const sample = (now: number) => {
      samples.push([now, Number(element.style.getPropertyValue("--step") || 0), element.dataset.drawn ?? ""]);
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
    Object.assign(window, { samples });
    window.scrollTo({ top: 6 * window.innerHeight, behavior: "instant" });
  });
  await expect.poll(() => stepOf(page), { timeout: 40_000 }).toBe(6);
  const samples = await page.evaluate(() => (window as unknown as { samples: [number, number, string][] }).samples);
  const at = (step: number) => samples.find((entry) => entry[1] >= step)![0];
  for (let index = 1; index <= 6; index++) expect(at(index - 0.01) - at(index - 0.99)).toBeGreaterThanOrEqual(1_900);
  expect(new Set(samples.flatMap((entry) => entry[2].split(" ").filter(Boolean)))).toEqual(new Set(["0", "1", "2", "3", "4", "5", "6"]));
  samples.forEach((entry) => expect(entry[2].split(" ").length).toBeLessThanOrEqual(2));
});

test("takes the visitor to a step from the path, with the mouse and the keyboard", async ({ page }) => {
  await open(page, SCREENS[0]);
  const stops = page.getByRole("navigation", { name: "Les étapes, du lagon à la maison" }).getByRole("link");
  await expect(stops).toHaveText(["Le lagon", "La baignade", "Les restaurants", "La plage", "Le marché", "La maison", "L’aube"]);
  for (const box of await stops.evaluateAll((all) => all.map((stop) => stop.getBoundingClientRect().toJSON()))) {
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(24);
  }
  await stops.nth(1).hover();
  await expect(stops.nth(1).locator(".journey-name")).toHaveCSS("opacity", "1");
  await stops.nth(1).click();
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY)), { timeout: 10_000 }).toBe(900);
  await expect.poll(() => stepOf(page), { timeout: 15_000 }).toBe(1);
  await stops.nth(0).focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => stepOf(page), { timeout: 15_000 }).toBe(0);
});

for (const size of SCREENS) {
  test(`keeps the white sentences readable on every photograph at ${size[0]}px`, async ({ page }) => {
    test.setTimeout(60_000);
    await open(page, size);
    for (let index = 1; index <= 6; index++) {
      await scrollTo(page, index * size[1]);
      await expect.poll(() => stepOf(page), { timeout: 15_000 }).toBe(index);
      const lines = page.locator(".journey-sentence").nth(index - 1).locator("> *");
      // The label is small text, the sentence is large text.
      for (const [line, minimum] of [[lines.first(), 4.5], [lines.last(), 3]] as const) {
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
  // 6,800 px: past the seven screens of the walk, and not past the section that follows it.
  for (let index = 0; index < 17; index++) await page.mouse.wheel(0, 400);
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 10_000 }).toBeGreaterThan(7 * 900);
  await expect(page.locator(".manifesto")).toBeInViewport();
});

test("loads the scene and the next photographs only once the visitor moves", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (request) => asked.push(decodeURIComponent(request.url())));
  await open(page, SCREENS[1]);
  await page.waitForLoadState("networkidle");
  expect(asked.filter((url) => url.includes("/images/sainte-anne/"))).toEqual([]);
  await scrollTo(page, 200);
  await expect.poll(() => asked.some((url) => url.includes("/images/sainte-anne/lagon"))).toBe(true);
});

test("fades the photographs into one another without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await open(page, SCREENS[0]);
  await scrollTo(page, 900);
  await expect.poll(() => stepOf(page), { timeout: 15_000 }).toBe(1);
  await expect(journey(page)).not.toHaveAttribute("data-canvas", /.+/);
  const photo = page.locator(".journey-photo").first();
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
      await expect(page.getByText(sentence)).toBeVisible();
      await expect(page.locator(".journey-photo img").nth(index)).toHaveAttribute("alt", /.{20,}/);
    }
    const tops = await page.locator(".journey-photo").evaluateAll((all) => all.map((photo) => photo.getBoundingClientRect().top));
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
    await context.close();
  });
}

test("is translated", async ({ page }) => {
  await open(page, SCREENS[0], "/en");
  await expect(page.getByRole("navigation", { name: "The steps, from the lagoon to the house" })).toBeVisible();
  await expect(page.locator(".journey-sentence p").last()).toHaveText("Tomorrow, you swim at sunrise");
});
