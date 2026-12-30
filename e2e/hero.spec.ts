import { test, expect, type Page } from "@playwright/test";
import { worstWhiteContrast } from "./contrast";

const TITLE = "Gîtes touristiques en bord de mer, sur la plage du bourg de Sainte-Anne, Guadeloupe";
// Noon at Sainte-Anne (UTC-4); the sun rises at 06:32 and sets at 17:43 that day.
const NOON = new Date("2026-12-30T16:00:00Z");

const clock = (page: Page) => page.locator(".sun-time time");
const slider = (page: Page) => page.getByRole("slider", { name: "Heure de la journée" });
const backToNow = (page: Page) => page.getByRole("button", { name: "Revenir à maintenant" });
const still = (page: Page) => page.locator(".lagoon-view img");
const logo = (page: Page) => page.locator("body > header .header-logo");
const language = (page: Page) => page.getByRole("banner").locator("summary[aria-label^='Langue']");
const book = (page: Page) => page.locator(".hero").getByRole("link", { name: "Réserver" });

const open = async (page: Page, route = "/fr", width = 1440, height = 900) => {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.setFixedTime(NOON);
  await page.goto(route);
};

const pastHero = async (page: Page) => {
  await page.locator("#gites").evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: "instant" }));
  await expect(page.locator("body")).toHaveAttribute("data-header", "solid");
};

test("sets the subtitle as the only hero title", async ({ page }) => {
  await open(page);
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toHaveText(TITLE);
  await expect(title).toBeVisible();
  await expect(page.locator(".hero").getByText(TITLE)).toHaveCount(1);
});

test("shows the hour it is at Sainte-Anne, with the day's sunset", async ({ page }) => {
  await open(page);
  await expect(clock(page)).toHaveText("12:00");
  await expect(page.locator(".sun-phrase")).toContainText("17:43");
  await expect(page.locator(".sun-tick")).toHaveText([/06:32$/, /17:43$/]);
  await expect(backToNow(page)).toBeHidden();
});

test("changes the hour with the sun, and comes back to now", async ({ page }) => {
  await open(page);
  await expect(clock(page)).toHaveText("12:00");
  await slider(page).fill("390");
  await expect(clock(page)).toHaveText("06:30");
  await expect(page.locator(".lagoon-sky > p").first()).toContainText("heure choisie");
  await backToNow(page).click();
  await expect(clock(page)).toHaveText("12:00");
  await expect(backToNow(page)).toBeHidden();
});

test("moves the sun from the keyboard", async ({ page }) => {
  await open(page);
  await expect(clock(page)).toHaveText("12:00");
  await slider(page).press("ArrowRight");
  await expect(clock(page)).toHaveText("12:05");
});

test("settles on the present after the first visit's sweep through the hours", async ({ page }) => {
  await page.clock.setFixedTime(NOON);
  await page.goto("/fr");
  await expect(clock(page)).toHaveText("12:00", { timeout: 10_000 });
  await expect(backToNow(page)).toBeHidden();
});

test("still tells the hour under reduced motion", async ({ page }) => {
  await open(page);
  await expect(clock(page)).toBeVisible();
  await expect(clock(page)).toHaveText("12:00");
});

test("draws the lagoon, or keeps the still photo where it cannot", async ({ page }) => {
  await open(page);
  const lagoon = page.locator(".lagoon");
  await expect(lagoon).toHaveAttribute("data-ready", "true");
  if ((await lagoon.getAttribute("data-live")) === "true") {
    await expect(page.locator(".lagoon-canvas")).toHaveCSS("opacity", "1");
  } else {
    await expect(still(page)).toBeVisible();
  }
});

test("keeps the still photo and the clock without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
  });
  await open(page);
  await expect(clock(page)).toHaveText("12:00");
  await expect(page.locator(".lagoon")).toHaveAttribute("data-live", "false");
  await expect(page.locator(".lagoon-canvas")).toHaveCSS("opacity", "0");
  await expect(still(page)).toBeVisible();
});

test("keeps the title and the still photo without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr");
  await expect(page.getByRole("heading", { level: 1, name: TITLE })).toBeVisible();
  await expect(still(page)).toBeVisible();
  await expect(slider(page)).toBeHidden();
  await context.close();
});

for (const [width, height] of [[1440, 900], [390, 844], [320, 568]]) {
  test(`fits the title and the Réserver button on the first screen at ${width}px`, async ({ page }) => {
    await open(page, "/fr", width, height);
    await expect(book(page)).toHaveAttribute("href", "/fr/contact");
    const title = (await page.locator(".hero-title").boundingBox())!;
    const box = (await book(page).boundingBox())!;
    if (width < 768) {
      expect(box.y).toBeGreaterThanOrEqual(title.y + title.height);
      expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThanOrEqual(1);
    } else {
      expect(box.x).toBeGreaterThan(title.x + title.width);
    }
    expect(box.y + box.height).toBeLessThanOrEqual(height);
  });
}

test("takes the hero button to the contact form", async ({ page }) => {
  await open(page);
  await book(page).click();
  await expect(page).toHaveURL(/\/fr\/contact$/);
  await expect(page.getByLabel("Nom complet")).toBeVisible();
});

test("is translated", async ({ page }) => {
  await open(page, "/en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Seaside holiday rentals right on the town beach of Sainte-Anne, Guadeloupe",
  );
  await expect(page.locator(".hero").getByRole("link", { name: "Book" })).toHaveAttribute("href", "/en/contact");
});

test("removes the Réserver button from the menu, on every page", async ({ page }) => {
  for (const route of ["/fr", "/fr/tarifs"]) {
    await open(page, route);
    await expect(page.getByRole("banner").getByRole("link", { name: "Réserver", includeHidden: true })).toHaveCount(0);
  }
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`keeps the page inside the viewport at ${width}px`, async ({ page }) => {
    await open(page, "/fr", width, 800);
    await expect(clock(page)).toHaveText("12:00");
    const overflowing = await page.evaluate(() =>
      [...document.querySelectorAll("body > header *, .lagoon-copy *")].filter(
        (element) => element.getBoundingClientRect().right > window.innerWidth + 1,
      ).length,
    );
    expect(overflowing).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("turns the header clear, then dark, then white with the scroll", async ({ page }) => {
  await open(page);
  const body = page.locator("body");
  const header = page.locator("body > header");
  await expect(body).toHaveAttribute("data-header", "hero");
  await expect(header).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(header).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(logo(page)).toHaveCSS("content", /logo-pieds-light\.svg/);

  await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 0.9, behavior: "instant" }));
  await expect(body).toHaveAttribute("data-header", "deep");
  await expect(header).toHaveCSS("background-color", "rgb(11, 58, 61)");

  await pastHero(page);
  await expect(header).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(logo(page)).not.toHaveCSS("content", /logo-pieds-light/);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(body).toHaveAttribute("data-header", "hero");
});

for (const width of [1440, 390]) {
  test(`keeps the logo at its normal size beside the language on the hero at ${width}px`, async ({ page }) => {
    await open(page, "/fr", width, 844);
    expect((await logo(page).boundingBox())!.height).toBe(64);
    await expect(language(page)).toBeVisible();
  });
}

for (const [route, width] of [["/fr", 1440], ["/fr", 1024], ["/fr", 768], ["/fr", 390], ["/fr/tarifs", 1440], ["/fr/tarifs", 390]] as const) {
  test(`centres the logo at the top of ${route} at ${width}px`, async ({ page }) => {
    await open(page, route, width, 800);
    await expect(logo(page)).toBeVisible();
    await expect(logo(page)).toHaveAttribute("src", /logo-pieds\.svg/);
    const box = await logo(page).boundingBox();
    expect(Math.abs(box!.x + box!.width / 2 - width / 2)).toBeLessThanOrEqual(1);
    expect(box!.y).toBeLessThan(16);
    expect(box!.height).toBeGreaterThanOrEqual(60);
  });
}

test("links the logo to the home page with an accessible name", async ({ page }) => {
  await open(page, "/fr/tarifs");
  await page.getByRole("banner").getByRole("link", { name: "Les Pieds dans l'eau" }).click();
  await expect(page).toHaveURL(/\/fr$/);
});

test("no longer sets the brand name as text in the header", async ({ page }) => {
  await open(page);
  await expect(page.locator("body > header .wordmark")).toHaveCount(0);
});

test("rolls a navigation label on keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/fr");
  await pastHero(page);
  const link = page.locator("body > header nav summary");
  await expect(link).toBeVisible();
  await link.focus();
  await expect
    .poll(() => link.locator(".roll-letter").first().evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42))
    .toBeLessThan(-5);
});

// The white words of the first screen have no veil behind them: the picture itself has to be dark enough.
const contrastBehind = async (page: Page, selector: string) => {
  const box = (await page.locator(selector).boundingBox())!;
  await page.addStyleTag({ content: `${selector}, ${selector} * { visibility: hidden !important; }` });
  return worstWhiteContrast(page, await page.screenshot({ clip: box }));
};

for (const [name, webgl] of [["drawn lagoon", true], ["still photo", false]] as const) {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    test(`keeps the header and title readable over the ${name} at ${width}px`, async ({ page }) => {
      if (!webgl) {
        await page.addInitScript(() => {
          const original = HTMLCanvasElement.prototype.getContext as (...args: unknown[]) => unknown;
          HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: unknown[]) {
            return args[0] === "webgl2" ? null : original.apply(this, args);
          } as typeof HTMLCanvasElement.prototype.getContext;
        });
      }
      await open(page, "/fr", width, height);
      await expect(clock(page)).toHaveText("12:00");
      await expect.poll(() => still(page).evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      expect.soft(await contrastBehind(page, "body > header summary[aria-label^='Langue']"), "header").toBeGreaterThanOrEqual(4.5);
      expect.soft(await contrastBehind(page, ".hero-title"), "title").toBeGreaterThanOrEqual(3);
    });
  }
}
