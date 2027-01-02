import { test, expect, type Page } from "@playwright/test";
import { worstWhiteContrast } from "./contrast";

const STEPS = 7;
const step = (page: Page, index: number) => page.locator(".walk-step").nth(index);

const open = async (page: Page, width: number, height: number) => {
  await page.setViewportSize({ width, height });
  await page.goto("/fr");
  await expect(page.locator("html")).not.toHaveAttribute("data-hero-intro", /.+/, { timeout: 5_000 });
  await expect(page.locator(".walk-stage")).toHaveAttribute("data-live", "");
  await page.waitForLoadState("networkidle");
  await page.mouse.move(width / 2, height / 2);
};

// One notch, then the glide and a pause.
const notch = async (page: Page, direction = 1) => {
  await page.mouse.wheel(0, 100 * direction);
  await page.waitForTimeout(1700);
};

const go = (page: Page, top: number) => page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
const decor = (page: Page) => page.evaluate(() => Number(document.documentElement.style.getPropertyValue("--story-step")));
// How far a picture has risen over the one before, from 0 to 1.
const risen = (page: Page, index: number) => step(page, index).evaluate((el) => Number(el.style.getPropertyValue("--in")));

test("keeps the stage on the screen while the pictures take their turn", async ({ page }) => {
  await open(page, 1440, 900);
  const pin = page.locator(".walk-pin");
  const top = async () => Math.round((await pin.boundingBox())!.y);
  await go(page, 450);
  expect(await top()).toBe(450);
  for (let screens = 1; screens <= STEPS + 1; screens += 0.5) {
    await go(page, screens * 900);
    expect(await top(), `after ${screens} screens`).toBe(0);
    expect((await pin.boundingBox())!.height).toBe(900);
  }
  await go(page, (STEPS + 1.5) * 900);
  expect(await top()).toBe(-450);
});

test("lets the wheel choose where the page stops", async ({ page }) => {
  await open(page, 1440, 900);
  await notch(page);
  expect(Math.round(await page.evaluate(() => window.scrollY))).toBe(100);
  await go(page, 2.3 * 900);
  await page.waitForTimeout(300);
  await notch(page);
  expect(Math.round(await page.evaluate(() => window.scrollY))).toBe(2.3 * 900 + 100);
});

test("answers the scroll at once", async ({ page }) => {
  await open(page, 1440, 900);
  await go(page, 900);
  await expect.poll(() => decor(page)).toBe(1);
  // Three pictures further: the decor is there within the second, not picture after picture.
  await go(page, 4 * 900);
  await page.waitForTimeout(900);
  expect(await decor(page)).toBeGreaterThan(3.95);
  await expect.poll(() => decor(page)).toBe(4);
  await expect(step(page, 3)).toHaveAttribute("data-current", "");
});

test("holds each picture and its whole sentence around its step, on both sides", async ({ page }) => {
  await open(page, 1440, 900);
  for (const share of [-0.18, -0.1, 0, 0.1, 0.18]) {
    await go(page, (3 + share) * 900);
    await expect.poll(() => decor(page), `at ${share}`).toBe(3);
    expect(await risen(page, 2)).toBe(1);
    expect(await risen(page, 3)).toBe(0);
    await expect(step(page, 2).locator(".walk-words"), `at ${share}`).toHaveCSS("opacity", "1");
    await expect(step(page, 2).locator(".walk-veil")).toHaveCSS("opacity", "1");
  }
});

test("raises the next picture in one go, in about half a second, both pictures sharp", async ({ page }) => {
  await open(page, 1440, 900);
  await go(page, 2 * 900);
  await expect.poll(() => decor(page)).toBe(2);
  // The page is past half-way: the curtain rises by itself, without waiting for more scroll.
  await go(page, 2.6 * 900);
  const seen: number[] = [];
  for (let look = 0; look < 12; look++) {
    await page.waitForTimeout(50);
    seen.push(await risen(page, 2));
  }
  expect(seen[0]).toBeGreaterThan(0);
  expect(seen[0]).toBeLessThan(0.7);
  expect(seen.at(-1)).toBeGreaterThan(0.97);
  for (const [index, share] of seen.entries()) if (index) expect(share).toBeGreaterThanOrEqual(seen[index - 1]);
  await expect.poll(() => decor(page)).toBe(3);
  // A curtain, not a blend: every picture keeps its full opacity.
  for (let index = 0; index <= STEPS; index++) await expect(step(page, index)).toHaveCSS("opacity", "1");
  expect(await step(page, 2).evaluate((el) => getComputedStyle(el).clipPath)).toMatch(/^inset\(/);
});

test("never rests between two pictures, and never turns back half-way", async ({ page }) => {
  await open(page, 1440, 900);
  await go(page, 2 * 900);
  await expect.poll(() => decor(page)).toBe(2);
  // Where the page is left, and the picture the decor ends on. Half-way, it keeps the picture it had.
  for (const [place, picture] of [[2.5, 2], [2.6, 3], [2.5, 3], [2.4, 2], [2.5, 2], [4.45, 4]]) {
    await go(page, place * 900);
    await page.waitForTimeout(900);
    expect(await decor(page), `left at ${place}`).toBe(picture);
    await expect(step(page, picture - 1).locator(".walk-words, .walk-opening")).toHaveCSS("opacity", "1");
    // The page itself has not moved: the scroll stays the visitor's.
    expect(await page.evaluate(() => window.scrollY)).toBe(Math.round(place * 900));
  }
});

test("has the first photograph ready before the first notch", async ({ page }) => {
  await open(page, 1440, 900);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(await step(page, 0).locator("img").evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
});

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`keeps the booking button in the same place all along the story, and only there, at ${width}px`, async ({ page }) => {
    await open(page, width, height);
    const button = page.locator(".hero-book");
    await expect(button).toBeVisible();
    const home = (await button.boundingBox())!;
    const go = (top: number) => page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
    const last = (STEPS + 1) * height;
    for (let share = 0; share <= 1; share += 0.1) {
      await go(last * share);
      expect(await button.boundingBox(), `at ${Math.round(share * 100)} %`).toEqual(home);
      const isOnTop = await button.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
      });
      expect(isOnTop, `at ${Math.round(share * 100)} %`).toBe(true);
    }
    const foot = await page.evaluate(() => document.documentElement.scrollHeight);
    for (const top of [last + height, (last + foot) / 2, foot]) {
      await go(top);
      await expect(button).toBeHidden();
    }
    // Back in the story, it is back too.
    await go(last);
    await expect(button).toBeVisible();
  });

  test(`moves the marker of the path from point to point, one step a screen of scroll, at ${width}px`, async ({ page }) => {
    await open(page, width, height);
    const path = page.locator(".walk-path");
    const middle = (locator: import("@playwright/test").Locator) =>
      locator.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return [Math.round(box.x + box.width / 2), Math.round(box.y + box.height / 2)];
      });
    await expect(path.locator("span")).toHaveCount(STEPS + 2);
    for (let index = 0; index <= STEPS + 1; index++) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), index * height);
      await expect(page.locator("html")).toHaveAttribute("data-story-step", String(index));
      await expect(path).toBeVisible();
      await expect.poll(() => middle(path.locator(".walk-marker"))).toEqual(await middle(path.locator("span").nth(index)));
      // The screen of that step, and no other, is the current one.
      await expect(index === 0 ? page.locator(".hero") : step(page, index - 1)).toHaveAttribute("data-current", "");
      await expect(page.locator(".hero[data-current], .walk-step[data-current]")).toHaveCount(1);
    }
    // The story over, the path goes with it.
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), (STEPS + 3) * height);
    await expect(page.locator("html")).toHaveAttribute("data-story-step", "end");
    await expect(path).toBeHidden();
  });

  test(`keeps the sentences clear of the button, which opens the calendar in the middle of the story, at ${width}px`, async ({ page }) => {
    await open(page, width, height);
    const button = page.locator(".hero-book");
    for (let index = 0; index <= STEPS; index++) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), (index + 1) * height);
      const words = (await step(page, index).locator(".walk-words, .walk-opening").boundingBox())!;
      expect(words.y + words.height, `screen ${index}`).toBeLessThan((await button.boundingBox())!.y - 12);
    }
    await button.click();
    await expect(page.locator(".hero-panel")).toBeInViewport({ ratio: 0.99 });
    await page.keyboard.press("Escape");
    await expect(page.locator(".hero-panel")).toHaveCount(0);
  });
}

test("leaves the rest of the page to a free scroll", async ({ page }) => {
  await open(page, 1440, 900);
  const start = await page.locator("#plage").evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY + 1200);
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), start);
  await page.waitForTimeout(300);
  await notch(page);
  expect(Math.round((await page.evaluate(() => window.scrollY)) - start)).toBe(100);
});

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`shows the owner's words, then a readable sentence on each photograph, at ${width}px`, async ({ page }) => {
    await open(page, width, height);
    await expect(step(page, 0).locator("h2")).toHaveText("Directement sur la plus belle plage de l’île");
    await expect(step(page, 0).locator("p")).toHaveText(/^Votre appartement se situe sur la plage de Sainte-Anne, ce qui vous permet de\s:$/);
    for (const [index, photo, words] of [
      [0, /vue-balcon/, ["h2", "p"]],
      [1, /allee-plage/, [".walk-sentence"]],
      [2, /baignade/, [".walk-sentence"]],
      [3, /nautique/, [".walk-sentence"]],
      [4, /restaurants/, [".walk-sentence"]],
      [5, /marche-plage/, [".walk-sentence"]],
      [6, /bourg-boulevard/, [".walk-sentence"]],
      [7, /coucher-soleil/, [".walk-sentence"]],
    ] as const) {
      const screen = step(page, index);
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), (index + 1) * height);
      await expect(screen).toHaveCSS("opacity", "1");
      await expect(screen.locator("img")).toHaveAttribute("src", photo);
      await expect.poll(() => screen.locator("img").evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
      await expect(screen.locator(".walk-words, .walk-opening")).toHaveCSS("opacity", "1");
      await expect(screen.locator(".walk-veil")).toHaveCSS("opacity", "1");
      for (const text of words) {
        await expect(screen.locator(text)).toHaveCSS("color", "rgb(255, 255, 255)");
        const box = (await screen.locator(text).boundingBox())!;
        const style = await page.addStyleTag({ content: ".walk-words, .walk-opening { visibility: hidden }" });
        expect.soft(await worstWhiteContrast(page, await page.screenshot({ clip: box })), `screen ${index}, ${text}`).toBeGreaterThanOrEqual(4.5);
        await style.evaluate((element) => (element as Element).remove());
      }
    }
  });
}

test("shows every sentence without motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  await expect(page.locator(".walk-words")).toHaveCount(STEPS);
  for (const words of await page.locator(".walk-words, .walk-opening").all()) await expect(words).toHaveCSS("opacity", "1");
});
