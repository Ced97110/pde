import { test, expect, type Page } from "@playwright/test";

const APARTMENTS = ["Sapotille", "Maracudja", "Carambole"];

const banner = (page: Page) => page.getByRole("banner");
const languageMenu = (page: Page) => banner(page).locator("summary[aria-label^='Langue']");
const menuButton = (page: Page) => banner(page).locator(".menu-trigger");
const menu = (page: Page) => banner(page).locator(".site-menu");
const closeButton = (page: Page) => menu(page).locator(".menu-close");
const columns = (page: Page) => menu(page).locator(".site-menu-column");
const footLinks = (page: Page) => menu(page).locator(".site-menu-links a");

// The button does nothing before React has hydrated: click until the menu answers.
const openMenu = async (page: Page) => {
  await expect(async () => {
    await menuButton(page).click({ timeout: 1000 });
    await expect(menu(page)).toBeVisible({ timeout: 500 });
  }).toPass();
  await expect(menu(page)).toHaveAttribute("data-state", "open");
};

const boxes = async (page: Page) => Promise.all((await columns(page).all()).map(async (column) => (await column.boundingBox())!));

const photosLoaded = async (page: Page) => {
  for (const image of await menu(page).locator("img").all()) {
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
  }
};

// Renders the dialog without running the entrance, to read where each column waits.
const waitingOffsets = async (page: Page) => {
  await expect(menu(page)).toHaveAttribute("data-state", "closed");
  return menu(page).evaluate((dialog: HTMLDialogElement) => {
    dialog.showModal();
    const offsets = [...dialog.querySelectorAll(".site-menu-column")].map((column) => {
      const { m41, m42 } = new DOMMatrix(getComputedStyle(column).transform);
      return { x: Math.sign(m41), y: Math.sign(m42) };
    });
    dialog.close();
    return offsets;
  });
};

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test.describe("desktop", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 720 });
  });

  test("puts the language far left and the round button top right of the header", async ({ page }) => {
    await page.goto("/fr");
    const language = await languageMenu(page).boundingBox();
    const logo = await banner(page).locator(".header-logo").boundingBox();
    expect(Math.round(language!.x)).toBe(48);
    expect(await menuButton(page).boundingBox()).toEqual({ x: 1372, y: 28, width: 56, height: 56 });
    expect(Math.round(logo!.x + logo!.width / 2)).toBe(720);
  });

  test("keeps the language at the edge on wide inner pages", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.goto("/fr/tarifs");
    expect(Math.round((await languageMenu(page).boundingBox())!.x)).toBe(48);
  });

  for (const route of ["/fr", "/fr/tarifs"]) {
    test(`draws a white disc with two unequal thin lines on ${route}`, async ({ page }) => {
      await page.goto(route);
      const button = menuButton(page);
      await expect(button).toHaveAccessibleName("Menu");
      await expect(button).toHaveAttribute("aria-expanded", "false");
      await expect(button).toHaveAttribute("aria-controls", "site-menu");
      await expect(button).toHaveCSS("background-color", "rgb(255, 255, 255)");
      await expect(button).toHaveCSS("border-top-left-radius", "50%");
      // The hairline is what keeps the white disc visible on the white header.
      await expect(button).toHaveCSS("border-top-width", "1px");
      const [top, bottom] = await Promise.all((await button.locator(".menu-disc-lines > span").all()).map(async (line) => (await line.boundingBox())!));
      expect(top.width).toBeGreaterThan(bottom.width);
      expect(bottom.y).toBeGreaterThan(top.y);
      for (const line of [top, bottom]) expect(line.height).toBeLessThanOrEqual(1.5);
    });
  }

  test("sets the three apartments side by side, edge to edge over 80% of the screen", async ({ page }) => {
    await page.goto("/fr/tarifs");
    await expect(menu(page)).toBeHidden();
    await openMenu(page);
    await expect(columns(page).locator(".site-menu-title")).toHaveText(APARTMENTS);
    await expect(columns(page).locator(".site-menu-subtitle")).toHaveText(["70 m² · 4 personnes · Vue mer", "35 m² · 4 personnes · Vue mer", "20 m² · 2 personnes · Vue jardin"]);
    expect(await boxes(page)).toEqual([0, 480, 960].map((x) => ({ x, y: 0, width: 480, height: 576 })));
    for (const [index, column] of (await columns(page).all()).entries()) {
      await expect(column).toHaveAttribute("href", `/fr/gites/${APARTMENTS[index].toLowerCase()}`);
    }
    await photosLoaded(page);
    // The words sit at 70% and 75% of the screen, 24px in.
    const title = (await columns(page).first().locator(".site-menu-title").boundingBox())!;
    const subtitle = (await columns(page).first().locator(".site-menu-subtitle").boundingBox())!;
    expect(Math.abs(title.y + title.height / 2 - 504)).toBeLessThanOrEqual(2);
    expect(Math.abs(subtitle.y + subtitle.height / 2 - 540)).toBeLessThanOrEqual(2);
    expect(Math.abs(title.x - 24)).toBeLessThanOrEqual(1);
  });

  for (const name of APARTMENTS) {
    test(`leads to ${name} and closes behind the navigation`, async ({ page }) => {
      await page.goto("/fr/tarifs");
      await openMenu(page);
      await columns(page).filter({ hasText: name }).click();
      await expect(page).toHaveURL(new RegExp(`/fr/gites/${name.toLowerCase()}$`));
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
      await expect(menu(page)).toBeHidden();
    });
  }

  test("offers booking, the phone, the address and the other pages in the foot", async ({ page }) => {
    await page.goto("/fr/tarifs");
    await openMenu(page);
    await expect(footLinks(page)).toHaveText(["La plage", "Appartements", "Photos", "Tarifs", "Situation", "Avis", "Contact"]);
    for (const [index, href] of ["/fr#plage", "/fr/gites", "/fr/galerie", "/fr/tarifs", "/fr/situation", "/fr/avis", "/fr/contact"].entries()) {
      await expect(footLinks(page).nth(index)).toHaveAttribute("href", href);
    }
    await expect(menu(page).getByRole("link", { name: "Réserver" })).toHaveAttribute("href", "/fr/reservation");
    await expect(menu(page).getByRole("link", { name: "0690 50 34 58" })).toHaveAttribute("href", "tel:+590690503458");
    await expect(menu(page).locator(".site-menu-address")).toHaveText("Boulevard Georges Mandel, Sainte-Anne");
  });

  test("leads to our own beach section, from the home page and from another one", async ({ page }) => {
    for (const route of ["/fr", "/fr/tarifs"]) {
      await page.goto(route);
      await openMenu(page);
      const beach = menu(page).getByRole("link", { name: "La plage" });
      await expect(beach).not.toHaveAttribute("target");
      await beach.click();
      await expect(menu(page)).toBeHidden();
      await expect(page).toHaveURL(/\/fr#plage$/);
      await expect.poll(async () => Math.abs((await page.locator("#plage").boundingBox())!.y - 112)).toBeLessThanOrEqual(2);
    }
  });

  test("closes over the beach section after the exit, when motion is allowed", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/fr");
    await openMenu(page);
    await menu(page).getByRole("link", { name: "La plage" }).click();
    await expect(menu(page)).toBeHidden();
    await expect(page).toHaveURL(/\/fr#plage$/);
    await expect.poll(async () => Math.abs((await page.locator("#plage").boundingBox())!.y - 112)).toBeLessThanOrEqual(2);
  });

  test("names the cross, locks the page, and gives the focus back on Escape", async ({ page }) => {
    await page.goto("/fr/tarifs");
    await openMenu(page);
    await expect(closeButton(page)).toHaveAccessibleName("Fermer");
    await expect(closeButton(page)).toHaveAttribute("aria-expanded", "true");
    expect(await closeButton(page).boundingBox()).toEqual({ x: 1372, y: 28, width: 56, height: 56 });
    await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
    await page.keyboard.press("Escape");
    await expect(menu(page)).toBeHidden();
    await expect(menuButton(page)).toBeFocused();
    await expect(page.locator("html")).not.toHaveCSS("overflow-y", "hidden");
  });

  test("closes from the cross", async ({ page }) => {
    await page.goto("/fr/tarifs");
    await openMenu(page);
    await closeButton(page).click();
    await expect(menu(page)).toBeHidden();
    await expect(menuButton(page)).toBeFocused();
  });

  test("closes when the browser goes back", async ({ page }) => {
    await page.goto("/fr/tarifs");
    await openMenu(page);
    await columns(page).first().click();
    await expect(page).toHaveURL(/sapotille$/);
    await openMenu(page);
    await page.goBack();
    await expect(page).toHaveURL(/tarifs$/);
    await expect(menu(page)).toBeHidden();
  });

  test("plays the entrance and the exit when motion is allowed", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/fr/tarifs");
    await openMenu(page);
    await expect(columns(page).locator(".site-menu-subtitle").last()).toHaveCSS("opacity", "1");
    await page.keyboard.press("Escape");
    await expect(menu(page)).toHaveAttribute("data-state", "closing");
    await expect(menu(page)).toBeVisible();
    await expect(menu(page)).toBeHidden();
    await expect(menuButton(page)).toBeFocused();
  });

  test("brings the columns in from above and below in turn", async ({ page }) => {
    await page.goto("/fr/tarifs");
    expect(await waitingOffsets(page)).toEqual([{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: 0, y: -1 }]);
  });

  test("widens the column under the pointer or the keyboard", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/fr/tarifs");
    await openMenu(page);
    const ratio = async (index: number) => {
      const widths = (await boxes(page)).map((box) => box.width);
      return widths[index] / Math.max(...widths.filter((_, other) => other !== index));
    };
    await columns(page).nth(1).hover();
    await expect.poll(() => ratio(1)).toBeGreaterThan(1.8);
    await expect(columns(page).nth(1).locator("img")).toHaveCSS("filter", "none");
    await expect(columns(page).nth(0).locator("img")).toHaveCSS("filter", "brightness(0.7) saturate(0.6)");
    await page.mouse.move(700, 700);
    await expect.poll(() => ratio(1)).toBeLessThan(1.05);
    // From the cross, the next stop is the first column.
    await closeButton(page).focus();
    await page.keyboard.press("Tab");
    await expect(columns(page).first()).toBeFocused();
    await expect.poll(() => ratio(0)).toBeGreaterThan(1.8);
  });

  test("moves nothing under reduced motion", async ({ page }) => {
    await page.goto("/fr/tarifs");
    await openMenu(page);
    for (const element of [columns(page).first(), menu(page).locator(".site-menu-foot")]) {
      await expect(element).toHaveCSS("transition-duration", "0s");
    }
    expect(await menu(page).evaluate((dialog) => dialog.getAnimations({ subtree: true }).length)).toBe(0);
  });

  test("still opens the language menu on click only", async ({ page }) => {
    await page.goto("/fr/tarifs");
    await languageMenu(page).hover();
    await page.waitForTimeout(300);
    await expect(banner(page).getByRole("link", { name: "English" })).toBeHidden();
  });

  test("closes the language dropdown with Escape and on an outside click", async ({ page }) => {
    await page.goto("/fr/tarifs");
    const english = banner(page).getByRole("link", { name: "English" });
    await languageMenu(page).click();
    await expect(english).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(english).toBeHidden();
    await expect(languageMenu(page)).toBeFocused();
    await languageMenu(page).click();
    await page.mouse.click(700, 500);
    await expect(english).toBeHidden();
  });

  test("changes language from the dropdown, staying on the page", async ({ page }) => {
    await page.goto("/fr/tarifs");
    await expect(languageMenu(page)).toContainText("FR");
    await languageMenu(page).click();
    await banner(page).getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL("/en/tarifs");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pricing & conditions");
  });

  for (const route of ["/fr", "/fr/gites/sapotille", "/en", "/en/gites/sapotille"]) {
    test(`no longer mentions availability on ${route}`, async ({ page }) => {
      await page.goto(route);
      const text = await page.locator("body").innerText();
      expect(text).not.toMatch(/disponibilités|availability/i);
    });
  }

  test("keeps the pages that left the header reachable from the footer", async ({ page }) => {
    await page.goto("/fr");
    const footer = page.locator("footer");
    for (const [name, href] of [
      ["Photos", "/fr/galerie"],
      ["Tarifs", "/fr/tarifs"],
      ["Situation", "/fr/situation"],
      ["Avis", "/fr/avis"],
    ]) {
      await expect(footer.getByRole("link", { name })).toHaveAttribute("href", href);
    }
  });
});

test.describe("phone", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test("keeps the language on the left and the round button on the right", async ({ page }) => {
    await page.goto("/fr");
    expect(Math.round((await languageMenu(page).boundingBox())!.x)).toBe(16);
    expect(await menuButton(page).boundingBox()).toEqual({ x: 322, y: 28, width: 56, height: 56 });
  });

  test("opens from the top of the home page", async ({ page }) => {
    await page.goto("/fr");
    await openMenu(page);
    await expect(closeButton(page)).toHaveAccessibleName("Fermer");
  });

  for (const [width, height] of [[390, 844], [360, 640]]) {
    test(`stacks three equal bands over the foot, all of it on screen at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/fr/tarifs");
      await openMenu(page);
      const bands = await boxes(page);
      bands.forEach((band, index) => {
        expect(band.x).toBe(0);
        expect(band.width).toBe(width);
        expect(Math.abs(band.height - bands[0].height)).toBeLessThan(1);
        if (index > 0) expect(Math.abs(band.y - (bands[index - 1].y + bands[index - 1].height))).toBeLessThan(1);
      });
      for (const target of await menu(page).locator("a, button").all()) {
        const box = (await target.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        expect(box.y + box.height).toBeLessThanOrEqual(height);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }

  test("brings the bands in from the left and the right in turn", async ({ page }) => {
    await page.goto("/fr/tarifs");
    expect(await waitingOffsets(page)).toEqual([{ x: -1, y: 0 }, { x: 1, y: 0 }, { x: -1, y: 0 }]);
  });

  test("speaks English on the English pages", async ({ page }) => {
    await page.goto("/en");
    await expect(menuButton(page)).toHaveAccessibleName("Menu");
    await openMenu(page);
    await expect(closeButton(page)).toHaveAccessibleName("Close");
    await expect(footLinks(page)).toHaveText(["The beach", "Apartments", "Photos", "Pricing", "Location", "Reviews", "Contact"]);
    await expect(columns(page).first().locator(".site-menu-subtitle")).toHaveText("70 m² · 4 guests · Sea view");
  });
});

test("opens the language dropdown without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr/tarifs");
  await languageMenu(page).click();
  await expect(banner(page).getByRole("link", { name: "English" })).toBeVisible();
  await context.close();
});
