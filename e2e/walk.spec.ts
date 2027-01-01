import { test, expect, type CDPSession, type Page } from "@playwright/test";
import { worstWhiteContrast } from "./contrast";

const STEPS = 4;
const step = (page: Page, index: number) => page.locator(".walk-step").nth(index);
const topOf = (page: Page, index: number) => step(page, index).evaluate((el) => Math.round(el.getBoundingClientRect().top));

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

test("slides one whole screen at each notch of the wheel, down then up", async ({ page }) => {
  await open(page, 1440, 900);
  for (let index = 0; index <= STEPS; index++) {
    await notch(page);
    expect(await topOf(page, index), `down, screen ${index}`).toBe(0);
  }
  await notch(page);
  expect(Math.round((await page.locator("#plage").boundingBox())!.y + (await page.locator("#plage").boundingBox())!.height)).toBe(0);
  for (let index = STEPS; index >= 0; index--) {
    await notch(page, -1);
    expect(await topOf(page, index), `up, screen ${index}`).toBe(0);
  }
  await notch(page, -1);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("starts from the hero without a jolt and slows down on arrival", async ({ page }) => {
  await open(page, 1440, 900);
  const places = await page.evaluate(
    () =>
      new Promise<[number, number][]>((resolve) => {
        const seen: [number, number][] = [];
        const start = performance.now();
        const look = () => {
          seen.push([performance.now() - start, window.scrollY]);
          if (performance.now() - start < 2200) requestAnimationFrame(look);
          else resolve(seen);
        };
        look();
        document.querySelector(".hero")!.dispatchEvent(new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true }));
      }),
  );
  const end = places.at(-1)![1];
  expect(end).toBeGreaterThan(800);
  const reached = (share: number) => places.find(([, y]) => y >= end * share)![0];
  // No more than a fifth of the way in the first fifth of a second.
  expect(places.find(([time]) => time >= 200)![1]).toBeLessThan(end * 0.2);
  // The last tenth of the way takes at least twice as long as a tenth in the middle.
  expect(reached(0.995) - reached(0.9)).toBeGreaterThan(2 * (reached(0.55) - reached(0.45)));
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
    const last = await step(page, STEPS).evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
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

  test(`moves the marker of the path from point to point, one step a screen, at ${width}px`, async ({ page }) => {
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
      await expect(page.locator(".hero[data-current], .walk-step[data-current]")).toHaveCount(1);
      await expect(index === 0 ? page.locator(".hero") : step(page, index - 1)).toHaveAttribute("data-current", "");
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
      await step(page, index).evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" }));
      const words = (await step(page, index).locator(".walk-words, .walk-opening").boundingBox())!;
      expect(words.y + words.height, `screen ${index}`).toBeLessThan((await button.boundingBox())!.y - 12);
    }
    await button.click();
    await expect(page.locator(".hero-panel")).toBeInViewport({ ratio: 0.99 });
    await page.keyboard.press("Escape");
    await expect(page.locator(".hero-panel")).toHaveCount(0);
  });
}

test("turns a single page for a long trackpad gesture", async ({ page }) => {
  await open(page, 1440, 900);
  for (let delta = 90; delta >= 2; delta *= 0.94) {
    await page.mouse.wheel(0, delta);
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(1500);
  expect(await topOf(page, 0)).toBe(0);
});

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
    ] as const) {
      const screen = step(page, index);
      await screen.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" }));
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

test.describe("under a finger", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 664 } });

  // A real swipe of the phone: `distance` pixels up the screen (down the page) in `time` milliseconds.
  const sessions = new WeakMap<Page, CDPSession>();
  async function swipe(page: Page, distance: number, time = 120) {
    const cdp = sessions.get(page) ?? (await page.context().newCDPSession(page));
    sessions.set(page, cdp);
    const from = distance > 0 ? 460 : 200;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 200, y: from }] });
    for (let part = 1; part <= 8; part++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 200, y: from - (distance * part) / 8 }] });
      await page.waitForTimeout(time / 8);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  }

  const topOf = (page: Page, index: number) => step(page, index).evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY));
  const rested = async (page: Page) => {
    await page.waitForTimeout(1_500);
    return page.evaluate(() => Math.round(window.scrollY));
  };

  test("slides to the same place whatever the swipe: short, long, slow or thrown", async ({ page }) => {
    await page.goto("/fr");
    await expect(page.locator(".walk-stage")).toHaveAttribute("data-live", "");
    const swipes: [number, number][] = [[60, 120], [500, 60], [250, 400], [30, 40]];
    for (const [index, [distance, time]] of swipes.entries()) {
      await swipe(page, distance, time);
      expect(await rested(page), `swipe of ${distance}px`).toBe(await topOf(page, index));
    }
    // Too short to be a swipe: the page has not moved at all.
    await swipe(page, 15);
    expect(await rested(page)).toBe(await topOf(page, 3));
    // And back, one screen at a time.
    await swipe(page, -90);
    expect(await rested(page)).toBe(await topOf(page, 2));
  });

  test("turns one page for two swipes in a row", async ({ page }) => {
    await page.goto("/fr");
    await expect(page.locator(".walk-stage")).toHaveAttribute("data-live", "");
    await swipe(page, 300, 40);
    const started = Date.now();
    await swipe(page, 300, 40);
    // The second swipe ended while the page was still sliding.
    expect(Date.now() - started).toBeLessThan(600);
    expect(await rested(page)).toBe(await topOf(page, 0));
  });

  test("leaves the scroll of the phone alone after the story, and settles on a screen on the way back", async ({ page }) => {
    await page.goto("/fr");
    await expect(page.locator(".walk-stage")).toHaveAttribute("data-live", "");
    const end = await page.locator(".walk").evaluate((el) => Math.round(el.getBoundingClientRect().bottom + window.scrollY));
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), end);
    await swipe(page, 300, 300);
    const free = await rested(page);
    expect(free).toBeGreaterThan(end + 100);
    await swipe(page, -(free - end + 150), 300);
    const stops = [end, await topOf(page, STEPS)];
    expect(stops).toContain(await rested(page));
  });
});
