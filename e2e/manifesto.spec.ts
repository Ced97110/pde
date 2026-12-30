import { test, expect, type Page } from "@playwright/test";
import { worstWhiteContrast } from "./contrast";

const SENTENCE = "Trois gîtes posés sur la plage de Sainte-Anne, à deux pas du marché. Pas besoin de voiture.";

const opacities = (page: Page) =>
  page.locator(".manifesto-word").evaluateAll((words) => words.map((word) => Number(getComputedStyle(word).opacity)));

const settle = async (page: Page, scrollY: number) => {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), scrollY);
  await page.waitForTimeout(400);
};

test("sits right after the hero, centred in a narrow column", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  const manifesto = page.locator(".manifesto");
  await expect(manifesto.locator("p")).toHaveText(SENTENCE);
  expect(await page.evaluate(
    () => document.querySelector(".hero")?.nextElementSibling?.classList.contains("manifesto"),
  )).toBe(true);
  await expect(manifesto.locator("p")).toHaveCSS("text-align", "center");
  const text = (await manifesto.locator("p").boundingBox())!;
  expect(text.width).toBeLessThanOrEqual(768);
  expect(Math.abs(text.x + text.width / 2 - 720)).toBeLessThan(1);
});

test("uses the full width of a phone, between the page margins", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  const text = (await page.locator(".manifesto p").boundingBox())!;
  expect(Math.round(text.width)).toBe(358);
});

test("is translated", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator(".manifesto p")).toHaveText(
    "Three gîtes right on the beach in Sainte-Anne, steps from the market. No car needed.",
  );
});

test("reveals the words one after another while the following ones stay hidden", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/fr");

  const words = page.locator(".manifesto-word");
  await expect(words).toHaveCount(SENTENCE.split(" ").length);
  // The words are dimmed only once the script has started.
  await expect(words.first()).toHaveCSS("opacity", "0.12");
  (await opacities(page)).forEach((opacity) => expect(opacity).toBeLessThan(0.2));

  const box = await page.locator(".manifesto").evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return { top: rect.top + window.scrollY, height: rect.height };
  });
  // The reveal runs from the section's top to its middle, each crossing 45% of the screen.
  const midway = box.top - 900 * 0.45 + box.height / 4;
  await settle(page, midway);
  const states = (await opacities(page)).map((opacity) => opacity === 1);
  const lastRevealed = states.lastIndexOf(true);
  expect(lastRevealed).toBeGreaterThan(0);
  expect(lastRevealed).toBeLessThan(states.length - 1);
  states.slice(0, lastRevealed).forEach((state) => expect(state).toBe(true));
  expect((await opacities(page)).at(-1)).toBeLessThan(0.2);

  await settle(page, box.top + box.height / 2);
  expect(new Set(await opacities(page))).toEqual(new Set([1]));
  await expect(words.first()).toHaveCSS("color", "rgb(255, 255, 255)");
});

test("reveals the text without any background colour", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/fr");
  const box = await page.locator(".manifesto").evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return { top: rect.top + window.scrollY, height: rect.height };
  });
  await settle(page, box.top + box.height);
  const backgrounds = await page.locator(".manifesto-word").evaluateAll((words) => words.map((word) => getComputedStyle(word).backgroundColor));
  expect(new Set(backgrounds)).toEqual(new Set(["rgba(0, 0, 0, 0)"]));
});

test("stays plain and readable under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  await expect(page.locator(".manifesto p")).toHaveCSS("color", "rgb(255, 255, 255)");
  expect(new Set(await opacities(page))).toEqual(new Set([1]));
});

test("stays readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr");
  await expect(page.locator(".manifesto p")).toHaveText(SENTENCE);
  await expect(page.locator(".manifesto-word").first()).toHaveCSS("opacity", "1");
  await context.close();
});

for (const width of [320, 390, 768, 1024]) {
  test(`keeps the sentence inside the viewport at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr");
    const box = await page.locator(".manifesto p").boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
  });
}

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`keeps the white words readable under the surface at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    // Noon at Sainte-Anne, when the water is brightest.
    await page.clock.setFixedTime(new Date("2026-12-30T16:00:00Z"));
    await page.goto("/fr");
    const sentence = page.locator(".manifesto p");
    await sentence.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(400);
    const box = (await sentence.boundingBox())!;
    await sentence.evaluate((el) => (el.style.visibility = "hidden"));
    expect(await worstWhiteContrast(page, await page.screenshot({ clip: box }))).toBeGreaterThanOrEqual(4.5);
  });
}
