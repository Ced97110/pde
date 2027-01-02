import { test, expect } from "@playwright/test";
import { worstWhiteContrast } from "./contrast";

const TITLE = "Baignez-vous à toute heure sur la plus belle plage de la Guadeloupe";

test("plays the title intro once per session and ends within 3 seconds", async ({ page }) => {
  await page.goto("/fr");
  const root = page.locator("html");
  await expect(page.getByRole("heading", { level: 1, name: TITLE })).toBeAttached();
  await expect(root).not.toHaveAttribute("data-hero-intro", /.+/, { timeout: 3_000 });
  await expect(page.locator(".hero-title")).toHaveText(TITLE);

  await page.reload();
  await expect(root).not.toHaveAttribute("data-hero-intro", /.+/);
  await expect(page.locator(".hero-title")).toBeVisible();
});

test("shows the title on a phone before any script has loaded", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/_next/static/chunks/*.js*", (route) => route.abort());
  await page.goto("/fr");
  await expect(page.locator("html")).toHaveAttribute("data-hero-intro", "pending");
  await expect(page.locator(".hero-title")).toBeVisible({ timeout: 1_000 });
});

test("shows the final hero at once under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  await expect(page.locator("html")).not.toHaveAttribute("data-hero-intro", /.+/);
  await expect(page.locator(".hero-title")).toBeVisible();
  await expect(page.getByRole("banner")).toBeVisible();
});

test("keeps the hero readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr");
  await expect(page.getByRole("heading", { level: 1, name: TITLE })).toBeVisible();
  await context.close();
});

test("rolls the hero button label on keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/fr");
  await expect(page.locator("html")).not.toHaveAttribute("data-hero-intro", /.+/, { timeout: 3_000 });
  const link = page.locator(".hero .hero-book");
  await expect(link).toBeVisible();
  await link.focus();
  await expect
    .poll(() => link.locator(".roll-letter").first().evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42))
    .toBeLessThan(-5);
});

for (const width of [320, 390, 768, 1024]) {
  test(`keeps the header and hero inside the viewport at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/fr");
    await expect(page.locator("html")).not.toHaveAttribute("data-hero-intro", /.+/, { timeout: 3_000 });
    const overflowing = await page.evaluate(() =>
      [...document.querySelectorAll("body > header *, .hero-title, .hero-title *")].filter(
        (element) => element.getBoundingClientRect().right > window.innerWidth + 1,
      ).length,
    );
    expect(overflowing).toBe(0);
  });
}

for (const [route, width] of [["/fr", 1440], ["/fr", 1024], ["/fr", 768], ["/fr", 390], ["/fr/tarifs", 1440], ["/fr/tarifs", 390]] as const) {
  test(`centres the logo at the top of ${route} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route);
    const logo = page.locator("body > header .header-logo");
    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute("src", /logo-eaux-bleues\.svg/);
    const box = await logo.boundingBox();
    expect(Math.abs(box!.x + box!.width / 2 - width / 2)).toBeLessThanOrEqual(1);
    expect(box!.y).toBeLessThan(16);
    expect(box!.height).toBeGreaterThanOrEqual(60);
  });
}

test("links the logo to the home page with an accessible name", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr/tarifs");
  await page.getByRole("banner").getByRole("link", { name: "Les Eaux Bleues" }).click();
  await expect(page).toHaveURL(/\/fr$/);
});

test("no longer sets the brand name as text in the header", async ({ page }) => {
  await page.goto("/fr");
  await expect(page.locator("body > header .wordmark")).toHaveCount(0);
});

test("uses one title on the hero", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  const hero = page.locator(".hero");
  await expect(hero.getByRole("heading", { level: 1 })).toHaveText(TITLE);
  await expect(hero.getByText("Les Pieds dans")).toHaveCount(0);
  await expect(hero.getByText(TITLE)).toHaveCount(1);
});

test("translates the hero title", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Swim at any hour on the most beautiful beach in Guadeloupe",
  );
});

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`puts the Réserver button under the title at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    await page.goto("/fr");
    const button = page.locator(".hero").getByRole("button", { name: "Réserver" });
    await expect(button).toHaveAttribute("href", "/fr/reservation");
    // The photograph never covers the ground of the button: its corner answers as the button.
    expect(await button.evaluate((link) => {
      const { left, top } = link.getBoundingClientRect();
      return document.elementFromPoint(left + 4, top + 4) === link;
    })).toBe(true);
    const title = (await page.locator(".hero-title").boundingBox())!;
    const box = (await button.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(title.y + title.height);
    expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThanOrEqual(1);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
  });
}

test("translates the hero button", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await expect(page.locator(".hero").getByRole("button", { name: "Book" })).toHaveAttribute("href", "/en/reservation");
});

test("keeps Réserver out of the header bar of the home page, and offers it inside the menu", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [route, inBar] of [["/fr", 0], ["/fr/tarifs", 1]] as const) {
    await page.goto(route);
    const banner = page.getByRole("banner");
    await expect(banner.getByRole("link", { name: "Réserver" })).toHaveCount(inBar);
    await expect(banner.locator(".site-menu").getByRole("link", { name: "Réserver", includeHidden: true })).toHaveAttribute("href", "/fr/reservation");
  }
});

test("reveals the button with the intro, and never leaves it hidden", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/fr");
  const button = page.locator(".hero").getByRole("button", { name: "Réserver" });
  await expect(page.locator("html")).not.toHaveAttribute("data-hero-intro", /.+/, { timeout: 3_000 });
  await expect(button).toBeVisible({ timeout: 3_000 });
  await expect(button).toHaveCSS("opacity", "1", { timeout: 3_000 });
});

test("names the residence above the title", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  await expect(page.locator(".hero .label").first()).toHaveText("Résidence Les Eaux Bleues, Sainte-Anne");
});

for (const [width, height] of [[1920, 1080], [1440, 900], [1024, 768], [768, 1024], [390, 844]]) {
  test(`fills the screen with one photo, under the header at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    await page.goto("/fr");
    const hero = (await page.locator(".hero").boundingBox())!;
    expect(hero).toMatchObject({ x: 0, y: 0, width, height });
    const photo = page.locator(".hero img");
    await expect(photo).toHaveCount(1);
    // The picture is laid out around the top of the palm: it passes the edges of the hero, which hides the rest, and
    // never leaves a gap.
    const box = (await photo.boundingBox())!;
    expect(box.x).toBeLessThanOrEqual(0);
    expect(box.y).toBeLessThanOrEqual(0);
    expect(box.x + box.width).toBeGreaterThanOrEqual(width - 0.5);
    expect(box.y + box.height).toBeGreaterThanOrEqual(height - 0.5);
    expect(await page.locator(".hero").evaluate((el) => getComputedStyle(el).overflow)).toBe("hidden");
  });

  test(`keeps the white text readable over the photo at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    await page.goto("/fr");
    await page.locator(".hero img").evaluate((image: HTMLImageElement) => image.decode());
    // The label is small text, the title is large text.
    for (const [selector, minimum] of [[".hero-copy .label", 4.5], [".hero-title", 3], [".hero-choice-name >> nth=1", 4.5], [".hero-choice-note >> nth=1", 4.5]] as const) {
      const text = page.locator(selector);
      await expect(text).toHaveCSS("color", "rgb(255, 255, 255)");
      const box = await text.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const { x, y, width: w, height: h } = range.getBoundingClientRect();
        return { x, y, width: w, height: h };
      });
      await text.evaluate((element) => (element.style.color = "transparent"));
      const shot = await page.screenshot({ clip: box });
      await text.evaluate((element) => (element.style.color = ""));
      expect(await worstWhiteContrast(page, shot)).toBeGreaterThanOrEqual(minimum);
    }
  });
}

test("still shows the photo without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr");
  await expect(page.locator(".hero img")).toBeVisible();
  await context.close();
});

test("shows a clear header all along the story, then a white and lower one", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  const banner = page.getByRole("banner");
  const bar = banner.locator(".site-header-bar");
  const end = await page.locator(".walk").evaluate((el) => Math.ceil(el.getBoundingClientRect().bottom + window.scrollY));
  const states = [
    { y: 0, ground: "rgba(0, 0, 0, 0)", height: 112, logo: 96, disc: 56 },
    // Still clear over the last picture of the story.
    { y: end - 300, ground: "rgba(0, 0, 0, 0)", height: 112, logo: 96, disc: 56 },
    { y: end + 10, ground: "rgb(255, 255, 255)", height: 76, logo: 60, disc: 44 },
    { y: 0, ground: "rgba(0, 0, 0, 0)", height: 112, logo: 96, disc: 56 },
  ];
  for (const { y, ground, height, logo, disc } of states) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await expect(bar).toHaveCSS("background-color", ground);
    expect(await bar.boundingBox()).toMatchObject({ x: 0, y: 0, height });
    await expect(banner.locator("summary[aria-label^='Langue']")).toBeVisible();
    expect((await banner.locator(".header-logo").boundingBox())!.height).toBe(logo);
    const button = (await banner.locator(".menu-trigger").boundingBox())!;
    expect(button).toMatchObject({ width: disc, height: disc });
    expect(button.y).toBe((height - disc) / 2);
  }
  // The photograph starts at the very top of the screen, behind the clear header.
  expect((await page.locator(".hero-media").boundingBox())!.y).toBe(0);
  expect((await page.locator(".hero img").boundingBox())!.y).toBeLessThanOrEqual(0);
});

const heroPhoto = (page: import("@playwright/test").Page) => page.locator(".hero-media img");
const opacityOf = (page: import("@playwright/test").Page) => heroPhoto(page).evaluate((el) => Number(getComputedStyle(el).opacity));

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`brings the hero photo in gradually, never at once, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    // The photograph is held back: nothing of it may show before it arrives.
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    await page.route(/_next\/image.*cocotier/, async (route) => {
      await held;
      await route.continue();
    });
    await page.goto("/fr", { waitUntil: "commit" });
    await expect(heroPhoto(page)).toBeAttached();
    expect(await opacityOf(page)).toBe(0);
    release();
    // Seen part of the way, then whole.
    await expect.poll(() => opacityOf(page), { intervals: [30], timeout: 4_000 }).toBeGreaterThan(0);
    expect(await opacityOf(page)).toBeLessThan(1);
    await expect.poll(() => opacityOf(page), { timeout: 3_000 }).toBe(1);
  });
}

test("shows the hero photo at once under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr");
  expect(await opacityOf(page)).toBe(1);
});

test("brings the hero photo in when the visitor comes from another page", async ({ page }) => {
  await page.goto("/fr/tarifs");
  await page.getByRole("link", { name: "Les Eaux Bleues" }).first().click();
  await expect(page).toHaveURL(/\/fr$/);
  await expect.poll(() => opacityOf(page), { timeout: 4_000 }).toBe(1);
  await expect(page.locator(".hero-media")).toHaveAttribute("data-shown", "");
});

test("still shows the hero photo when its script fails", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLImageElement.prototype.decode = () => new Promise(() => {});
  });
  await page.goto("/fr");
  await expect.poll(() => opacityOf(page), { timeout: 6_000 }).toBe(1);
});

// In the 2000x1472 photo, as a share of its height: the water in front of the rocks the palm stands on.
const SAND = 1141 / 1472;
// Under the header, which is 112px high over the hero.
const GAP = 124;

for (const [width, height] of [[2560, 1440], [1920, 1080], [1536, 864], [1440, 900], [1280, 800], [1024, 768], [768, 1024], [430, 932], [390, 844], [360, 640], [844, 390]]) {
  test(`keeps the top of the palm ${GAP}px under the top of the screen, and its ground in view, at ${width}x${height}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    await page.goto("/fr");
    await expect(heroPhoto(page)).toHaveJSProperty("complete", true);
    // Loaded is not painted: until then the screen shows the night ground, which reads as the palm.
    await heroPhoto(page).evaluate(async (el: HTMLImageElement) => {
      await el.decode();
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    });
    // Read on the screen itself: the first row, under the header, where something stands out of the sky.
    const shot = (await page.screenshot({ clip: { x: 0, y: 112, width, height: Math.min(height - 112, 120) } })).toString("base64");
    const top = await page.evaluate(async (data) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")!;
      context.drawImage(bitmap, 0, 0);
      const { data: pixels } = context.getImageData(0, 0, bitmap.width, bitmap.height);
      const [from, to] = [Math.round(bitmap.width * 0.3), Math.round(bitmap.width * 0.7)];
      for (let y = 0; y < bitmap.height; y += 1) {
        let palm = 0;
        for (let x = from; x < to; x += 1) {
          const at = (y * bitmap.width + x) * 4;
          if (pixels[at + 2] - Math.max(pixels[at], pixels[at + 1]) < 25) palm += 1;
        }
        if (palm >= 2) return y + 112;
      }
      return -1;
    }, shot);
    expect(Math.abs(top - GAP)).toBeLessThanOrEqual(2);
    // The palm stands in the middle, under the logo.
    const middle = await heroPhoto(page).evaluate((el) => el.getBoundingClientRect().left + el.getBoundingClientRect().width * 0.513);
    // It is 1.3 % right of the middle of its photograph: as much on a screen that shows the whole width.
    expect(Math.abs(middle - width / 2)).toBeLessThanOrEqual(width * 0.013 + 1);

    const [skyTop, sand, bottom, pressed] = await heroPhoto(page).evaluate((el: HTMLImageElement, share) => {
      const box = el.getBoundingClientRect();
      return [box.top, box.top + box.height * share, box.bottom, box.height / el.offsetHeight];
    }, SAND);
    expect(skyTop).toBeLessThanOrEqual(0.5);
    expect(bottom).toBeGreaterThanOrEqual(height - 0.5);
    expect(pressed).toBeGreaterThanOrEqual(0.875);
    // A phone held sideways is too low for both: it keeps the palm.
    if (width / height < 2) expect(sand).toBeLessThanOrEqual(height);
  });
}

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`offers two equal ways on the first screen, the story or the apartments, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/fr");
    await expect(page.locator("html")).not.toHaveAttribute("data-hero-intro", /.+/, { timeout: 3_000 });
    const ways = page.getByRole("navigation", { name: "Deux façons de visiter" }).getByRole("link");
    await expect(ways).toHaveText([/Suivre le récit.*Du portail à la mer, en images/, /Voir les appartements.*Sans passer par le récit/]);
    const [story, units] = [(await ways.nth(0).boundingBox())!, (await ways.nth(1).boundingBox())!];
    // Two cells of the same size, inside the screen, clear of the booking button under them.
    expect(Math.round(story.width)).toBe(Math.round(units.width));
    expect(Math.abs(story.height - units.height)).toBeLessThanOrEqual(1);
    expect(units.x + units.width).toBeLessThanOrEqual(width);
    const book = (await page.locator(".hero-book").boundingBox())!;
    expect(units.y + units.height).toBeLessThan(book.y);
    // No way out of a story that has not begun.
    await expect(page.locator(".story-skip")).toBeHidden();

    await ways.nth(1).click();
    // The title of the apartments comes to the top of the screen, and stays there.
    const top = () => page.locator("#gites").evaluate((el) => Math.round(el.getBoundingClientRect().top));
    await expect.poll(top, { timeout: 8_000 }).toBeLessThanOrEqual(height / 4);
    await page.waitForTimeout(800);
    expect(await top()).toBeLessThanOrEqual(height / 4);
    expect(await top()).toBeGreaterThan(-height);
    await expect(page.locator(".story-skip")).toBeHidden();
  });

  test(`starts the story from the first screen, and lets the visitor leave it at any picture, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/fr");
    await expect(page.locator("html")).not.toHaveAttribute("data-hero-intro", /.+/, { timeout: 3_000 });
    await page.getByRole("link", { name: /Suivre le récit/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-story-step", "1", { timeout: 8_000 });
    const skip = page.getByRole("link", { name: "Passer le récit" });
    await expect(skip).toBeVisible();
    // On the line of the booking button, and clear of it.
    const [out, book] = [(await skip.boundingBox())!, (await page.locator(".hero-book").boundingBox())!];
    expect(out.x).toBeGreaterThan(book.x + book.width);
    expect(out.x + out.width).toBeLessThanOrEqual(width);
    expect(Math.abs(out.y + out.height / 2 - (book.y + book.height / 2))).toBeLessThanOrEqual(2);
    await skip.click();
    const top = () => page.locator("#gites").evaluate((el) => Math.round(el.getBoundingClientRect().top));
    await expect.poll(top, { timeout: 8_000 }).toBeLessThanOrEqual(height / 4);
    await expect(skip).toBeHidden();
  });
}
