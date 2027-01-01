import { test, expect, type Page } from "@playwright/test";
import { worstWhiteContrast } from "./contrast";

const STEPS = 2;
const current = (page: Page) => page.locator(".walk-step[data-current]");

// Screens of scroll since the stage was pinned.
const walkTo = (page: Page, screens: number) =>
  page.locator("#plage").evaluate((el, count) => {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + window.innerHeight * count, behavior: "instant" });
  }, screens);

const open = async (page: Page, width: number, height: number) => {
  await page.setViewportSize({ width, height });
  await page.goto("/fr");
  await expect(page.locator("html")).not.toHaveAttribute("data-hero-intro", /.+/, { timeout: 5_000 });
};

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test.describe(`at ${width}px`, () => {
    test("opens on the owner's words alone, on white, whole under the header", async ({ page }) => {
      await open(page, width, height);
      await walkTo(page, 0);
      await expect(current(page)).toHaveClass(/walk-message/);
      await expect(current(page).locator("h2")).toHaveText("Directement sur la plus belle plage de l’île");
      await expect(current(page).locator("p")).toHaveText(/^Votre appartement se situe sur la plage de Sainte-Anne, ce qui vous permet de\s:$/);
      const title = (await current(page).locator("h2").boundingBox())!;
      const last = (await current(page).locator("p").last().boundingBox())!;
      expect(title.y).toBeGreaterThanOrEqual(56);
      expect(last.y + last.height).toBeLessThanOrEqual(height);
    });

    test("gives way to the balcony at the first movement, then shows each screen in turn, readable", async ({ page }) => {
      test.setTimeout(90_000);
      await open(page, width, height);
      await walkTo(page, 0);
      await walkTo(page, 0.12);
      await expect(page.locator(".walk-step").nth(1).locator("img")).toHaveAttribute("src", /vue-balcon/);
      for (let index = 1; index <= STEPS; index++) {
        if (index > 1) await walkTo(page, index - 0.5);
        const step = page.locator(".walk-step").nth(index);
        if (index === 2) await expect(step.locator("img")).toHaveAttribute("src", /allee-plage/);
        await expect(step).toHaveAttribute("data-current", "", { timeout: 8_000 });
        await expect(page.locator(".walk-step[data-shown]")).toHaveCount(1);
        expect(Math.round((await page.locator(".walk-stage").boundingBox())!.y)).toBe(0);
        await expect.poll(() => step.locator("img").evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
        await expect(step.locator(".walk-words")).toHaveCSS("opacity", "1");
        await expect(step.locator(".walk-veil")).toHaveCSS("opacity", "1");
        const box = (await step.locator(".walk-sentence").boundingBox())!;
        await page.addStyleTag({ content: ".walk-words { visibility: hidden }" }).then(async (style) => {
          const shot = await page.screenshot({ clip: box });
          expect.soft(await worstWhiteContrast(page, shot), `step ${index}`).toBeGreaterThanOrEqual(4.5);
          await style.evaluate((element) => (element as Element).remove());
        });
      }
    });
  });
}

test("leaves the white page at one notch of the wheel", async ({ page }) => {
  await open(page, 1440, 900);
  await walkTo(page, 0);
  await expect(page.locator(".walk-message")).toHaveAttribute("data-current", "");
  await page.mouse.move(720, 450);
  await page.mouse.wheel(0, 120);
  await expect(page.locator(".walk-step").nth(1)).toHaveAttribute("data-current", "", { timeout: 8_000 });
});

test("comes back to the white page on the way up", async ({ page }) => {
  await open(page, 1440, 900);
  await walkTo(page, 0.5);
  await expect(page.locator(".walk-step").nth(1)).toHaveAttribute("data-current", "", { timeout: 8_000 });
  await walkTo(page, 0);
  await expect(page.locator(".walk-message")).toHaveAttribute("data-current", "", { timeout: 8_000 });
  await expect(page.locator(".walk-message")).toHaveCSS("opacity", "1");
});

for (const mode of ["reduced motion", "a low screen"]) {
  test(`lays the screens one after another under ${mode}`, async ({ page }) => {
    const isLow = mode === "a low screen";
    await page.setViewportSize(isLow ? { width: 667, height: 375 } : { width: 1440, height: 900 });
    if (!isLow) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/fr");
    const tops = await page.locator(".walk-step").evaluateAll((steps) => steps.map((step) => step.getBoundingClientRect().top));
    expect(tops).toHaveLength(STEPS + 1);
    tops.slice(1).forEach((top, index) => expect(top).toBeGreaterThan(tops[index]));
    await expect(page.locator(".walk-words").last()).toHaveCSS("opacity", "1");
  });
}
