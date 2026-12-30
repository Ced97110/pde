import { readdirSync } from "node:fs";
import { join } from "node:path";
import { test, expect, type Page } from "@playwright/test";

const TITLES = {
  fr: "Gîtes touristiques en bord de mer, sur la plage du bourg de Sainte-Anne, Guadeloupe",
  en: "Seaside holiday rentals right on the town beach of Sainte-Anne, Guadeloupe",
};
const SIZES = [[1440, 900], [390, 844]];

const walk = (page: Page) => page.locator(".walk");
const steps = (page: Page) => page.locator(".walk-step");
const labels = (page: Page) => page.locator(".walk-label");
const title = (page: Page) => page.getByRole("heading", { level: 1 });
const firstPhoto = (page: Page) => page.locator(".walk-photo img").first();

const open = async (page: Page, route = "/fr", width = 1440, height = 900) => {
  await page.setViewportSize({ width, height });
  await page.goto(route);
};

// The photos are on screen: drawn on the canvas where WebGL 2 exists, else each step shows its own.
const expectPhotos = async (page: Page) => {
  const webgl = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl2"));
  if (webgl) {
    await expect(walk(page)).toHaveAttribute("data-live", "true", { timeout: 15_000 });
    await expect(page.locator(".walk-canvas")).toBeVisible();
  } else {
    await expect(walk(page)).toHaveAttribute("data-live", "false");
    for (const photo of await page.locator(".walk-photo img").all()) await expect(photo).toBeVisible();
  }
};

for (const [locale, text] of Object.entries(TITLES)) {
  test(`shows the title in ${locale}`, async ({ page }) => {
    await open(page, `/${locale}`);
    await expect(title(page)).toHaveText(text);
    await expect(title(page)).toBeVisible();
  });
}

test("takes the Réserver button to the contact form", async ({ page }) => {
  await open(page);
  const book = page.locator(".hero").getByRole("link", { name: "Réserver" });
  await expect(book).toHaveAttribute("href", "/fr/contact");
  await book.click();
  await expect(page).toHaveURL(/\/fr\/contact$/);
  await expect(page.getByLabel("Nom complet")).toBeVisible();
});

test("sends the English Book button to the English form", async ({ page }) => {
  await open(page, "/en");
  await expect(page.locator(".hero").getByRole("link", { name: "Book" })).toHaveAttribute("href", "/en/contact");
});

test("walks in six numbered steps", async ({ page }) => {
  await open(page);
  await expect(steps(page)).toHaveCount(6);
  await expect(labels(page)).toHaveCount(6);
  await expect(page.locator(".walk-count")).toHaveText(["1 / 6", "2 / 6", "3 / 6", "4 / 6", "5 / 6", "6 / 6"]);
});

test("writes every label in readable ink on white", async ({ page }) => {
  await open(page);
  for (const label of await labels(page).all()) await expect(label).toHaveCSS("background-color", "rgb(255, 255, 255)");
  const ratios = await labels(page).evaluateAll((list) => {
    const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const luminance = (color: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((value) => {
        const c = value / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    // The button's words sit on its own fill, everything else on the label.
    const ground = (element: Element): string => {
      const color = getComputedStyle(element).backgroundColor;
      return color === "rgba(0, 0, 0, 0)" ? ground(element.parentElement!) : color;
    };
    return list.flatMap((label) =>
      [...label.querySelectorAll("*")]
        .filter((el) => [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent!.trim()))
        .map((el) => {
          const [dark, light] = [luminance(getComputedStyle(el).color), luminance(ground(el))].sort((a, b) => a - b);
          return { text: el.textContent!.slice(0, 30), ratio: (light + 0.05) / (dark + 0.05) };
        }),
    );
  });
  expect(ratios.length).toBeGreaterThanOrEqual(12);
  expect(ratios.filter(({ ratio }) => ratio < 4.5)).toEqual([]);
});

for (const [width, height] of SIZES) {
  test(`fits the first label on the first screen at ${width}px`, async ({ page }) => {
    await open(page, "/fr", width, height);
    const header = (await page.locator("body > header").boundingBox())!;
    const box = (await labels(page).first().boundingBox())!;
    expect(box.x).toBe(0);
    expect(box.y).toBeGreaterThanOrEqual(header.height);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
  });

  test(`has no horizontal overflow at ${width}px`, async ({ page }) => {
    await open(page, "/fr", width, height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("keeps the sentence under the title for wider screens", async ({ page }) => {
  await open(page);
  const sentence = page.locator(".hero .walk-label p:not(.walk-count)");
  await expect(sentence).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(sentence).toBeHidden();
});

test("draws the photos, or shows each step's own where WebGL 2 is missing", async ({ page }) => {
  await open(page);
  await expectPhotos(page);
});

test("still shows the photos under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await expectPhotos(page);
});

test("shows the title and the first photo without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr");
  await expect(title(page)).toBeVisible();
  await expect(firstPhoto(page)).toBeVisible();
  await expect.poll(() => firstPhoto(page).evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  await context.close();
});

test("ends the walk on the feet", async ({ page }) => {
  await open(page);
  await steps(page).last().evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: "instant" }));
  const line = steps(page).last().locator(".walk-line");
  await expect(line).toContainText("pieds");
  await expect(line).toBeInViewport({ ratio: 1 });
});

test("uses all nine beach photos", async ({ page }) => {
  await open(page);
  await page.evaluate(async () => {
    for (let top = 0; top < document.body.scrollHeight; top += window.innerHeight) {
      window.scrollTo({ top, behavior: "instant" });
      await new Promise(requestAnimationFrame);
    }
  });
  const sources = await page.locator("img").evaluateAll((list) =>
    list.map((el) => decodeURIComponent(`${el.getAttribute("src")} ${el.getAttribute("srcset")}`)).join(" "),
  );
  const used = new Set([...sources.matchAll(/\/images\/plage\/([\w-]+\.jpg)/g)].map((match) => match[1]));
  const files = readdirSync(join(__dirname, "../public/images/plage")).sort();
  expect(files).toHaveLength(9);
  expect([...used].sort()).toEqual(files);
});
