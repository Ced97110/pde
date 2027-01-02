import { test, expect, type Page } from "@playwright/test";

const open = async (page: Page, width: number, height: number, route = "/fr") => {
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(route);
};

const SEA = [7, 43, 77];
const NIGHT = "rgb(4, 28, 51)";
const rgb = ([red, green, blue]: number[]) => `rgb(${red}, ${green}, ${blue})`;
const scrollToView = (page: Page) =>
  page.evaluate(() => window.scrollTo({ top: document.querySelector(".island-view")!.getBoundingClientRect().top + window.scrollY - 112, behavior: "instant" }));

test("lets the evening fall with the scroll: white page, sea at the map, the same night as the footer at the end", async ({ page }) => {
  await open(page, 1440, 900);
  const body = page.locator("body");
  await expect(body).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(async () => {
    await scrollToView(page);
    await expect(body).toHaveCSS("background-color", rgb(SEA), { timeout: 500 });
  }).toPass();
  await expect(page.locator(".distances")).toHaveCSS("background-color", rgb(SEA));
  await expect(page.locator(".distances h2")).toHaveCSS("color", "rgb(247, 227, 181)");
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  for (const part of ["body", ".night", "footer"]) await expect(page.locator(part)).toHaveCSS("background-color", NIGHT);
  // Back at the top, the day is white again.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(body).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator("header").first().locator(".site-header-bar")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
});

test("gives the evening its own colours without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr");
  await expect(page.locator(".reviews h2")).toHaveCSS("color", "rgb(11, 58, 61)");
  await expect(page.locator(".distances")).toHaveCSS("background-color", rgb(SEA));
  await expect(page.locator(".distances h2")).toHaveCSS("color", "rgb(247, 227, 181)");
  await expect(page.locator(".night")).toHaveCSS("background-color", NIGHT);
  await context.close();
});

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`melts the map into the page at ${width}px: no step at the edges of the canvas`, async ({ page }) => {
    await open(page, width, height);
    const island = page.locator(".island");
    await island.scrollIntoViewIfNeeded();
    await expect(island).toHaveAttribute("data-ready", "true", { timeout: 30_000 });
    // The mean colour of a few rows of open sea, along the left side of the screen, clear of any text.
    const rowsAt = async (y: number) => {
      const shot = await page.screenshot({ clip: { x: 0, y, width: 12, height: 3 } });
      return page.evaluate(async (data) => {
        const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
        const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")!;
        context.drawImage(bitmap, 0, 0);
        const { data: pixels } = context.getImageData(0, 0, bitmap.width, bitmap.height);
        return [0, 1, 2].map((channel) => pixels.filter((_, index) => index % 4 === channel).reduce((sum, value) => sum + value, 0) / (pixels.length / 4));
      }, shot.toString("base64"));
    };
    const canvasTop = () => page.locator(".island-canvas").evaluate((element) => element.getBoundingClientRect().top);
    const canvasFoot = () => page.locator(".island-canvas").evaluate((element) => element.getBoundingClientRect().bottom);
    const expectSea = (colour: number[]) => colour.forEach((value, channel) => expect(Math.abs(value - SEA[channel])).toBeLessThan(3));

    // The upper edge, behind the title of the section.
    await page.evaluate(() => window.scrollBy({ top: document.querySelector(".island-canvas")!.getBoundingClientRect().top - 300, behavior: "instant" }));
    const top = Math.round(await canvasTop());
    expectSea(await rowsAt(top - 4));
    expectSea(await rowsAt(top + 1));
    // The lower edge, under the strip of places.
    await page.evaluate(() => window.scrollBy({ top: document.querySelector(".island-canvas")!.getBoundingClientRect().bottom - window.innerHeight + 40, behavior: "instant" }));
    await expect(page.locator("body")).toHaveCSS("background-color", rgb(SEA));
    const foot = Math.round(await canvasFoot());
    expectSea(await rowsAt(foot - 4));
    expectSea(await rowsAt(foot + 1));
  });
}

test("is translated", async ({ page }) => {
  await open(page, 1440, 900, "/en");
  await expect(page.locator(".distances h2")).toHaveText("From your door");
});

for (const route of ["/fr", "/en", "/fr/situation"]) {
  for (const width of [320, 390, 768, 1024]) {
    test(`stays inside the viewport on ${route} at ${width}px`, async ({ page }) => {
      await open(page, width, 800, route);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  }
}

test("lists every place of the map and opens its card on a click", async ({ page }) => {
  await open(page, 1440, 900);
  const island = page.locator(".island");
  await expect(island.locator(".island-list button")).toHaveText([
    /La plage.*à votre porte/, /Le bourg.*5 min à pied/, /L’îlet du Gosier.*20 min en voiture/, /L’aéroport.*30 min en voiture/, /La Pointe des Châteaux.*40 min/,
    /La Pointe de la Grande Vigie.*40 min/, /Malendure.*La Basse-Terre/, /La cascade aux Écrevisses.*La Basse-Terre/, /La Soufrière.*La Basse-Terre/, /Les bains chauds.*La Basse-Terre/,
  ]);
  const place = island.getByRole("button", { name: /La Pointe des Châteaux/, pressed: false });
  await place.click();
  await expect(island.locator(".island-card h3")).toHaveText("La Pointe des Châteaux");
  await expect(island.locator(".island-facts")).toHaveText("40 min en voiture · 25,6 km par la route");
  await expect(island.locator(".island-list button[aria-pressed='true']")).toHaveCount(1);
  await island.getByRole("button", { name: "Revenir à la carte" }).click();
  await expect(island.locator(".island-card")).toHaveCount(0);
});

test("drives the map from the keyboard, and Escape comes back to the island", async ({ page }) => {
  await open(page, 1440, 900, "/en");
  const island = page.locator(".island");
  await island.getByRole("button", { name: "La Soufrière" }).focus();
  await page.keyboard.press("Enter");
  await expect(island.locator(".island-card h3")).toHaveText("La Soufrière");
  // The owner's 50 minutes are for Basse-Terre as a whole: a single place shows its road distance only.
  await expect(island.locator(".island-facts")).toHaveText("82.9 km by road");
  await page.keyboard.press("Escape");
  await expect(island.locator(".island-card")).toHaveCount(0);
});

test("keeps a still picture and the whole list without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/fr");
  await expect(page.locator(".island-still")).toBeVisible();
  await expect(page.locator(".island-loader")).toBeHidden();
  await expect(page.locator(".island-canvas")).toBeHidden();
  await expect(page.locator(".island-list button")).toHaveCount(10);
  await context.close();
});

test("waits for the 3D map with the logo in relief and no picture, and keeps the name of the house on a phone", async ({ page }) => {
  test.slow();
  let release = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  const stills: string[] = [];
  page.on("request", (request) => request.url().includes("/map/overview") && stills.push(request.url()));
  await page.route("**/map/satellite-2048.avif", async (route) => {
    await gate;
    await route.continue();
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr");
  await scrollToView(page);
  const loader = page.locator(".island-loader");
  // Seen, not only read aloud; then the truth about a slow line.
  await expect(loader.getByRole("status")).toHaveText(/La carte se charge|Connexion lente/);
  // One file out of five is held back: the figure stops short of the end, and says so.
  await expect.poll(async () => Number(await loader.getByRole("progressbar").getAttribute("aria-valuenow"))).toBeGreaterThan(50);
  expect(Number(await loader.getByRole("progressbar").getAttribute("aria-valuenow"))).toBeLessThan(100);
  await expect(loader.getByRole("status")).toContainText("Connexion lente", { timeout: 10_000 });
  await expect(loader).toHaveAttribute("data-drawn", "true", { timeout: 20_000 });
  await expect(page.locator(".island-loader img")).toHaveCount(0);
  await expect(page.locator(".island-still")).toHaveCount(0);
  release();
  await expect(page.locator(".island")).toHaveAttribute("data-ready", "true", { timeout: 30_000 });
  await expect(page.locator(".island-loader")).toBeHidden();
  expect(stills).toEqual([]);
  const tag = (await page.locator(".island-home .island-tag").boundingBox())!;
  expect(tag.x).toBeGreaterThanOrEqual(0);
  expect(tag.x + tag.width).toBeLessThanOrEqual(390);
});

for (const [what, pattern] of [["pictures", "**/map/terrain.avif"], ["script", "script"]]) {
  test(`says when the ${what} of the map cannot come, keeps the places open, and starts again on a click`, async ({ page }) => {
    test.slow();
    let isCut = false;
    const matches = (url: URL) => (pattern === "script" ? url.pathname.endsWith(".js") : url.pathname === "/map/terrain.avif");
    await page.route(matches, (route) => (isCut ? route.abort() : route.continue()));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/fr", { waitUntil: "networkidle" });
    isCut = true;
    await scrollToView(page);
    const loader = page.locator(".island-loader");
    await expect(loader.getByRole("status")).toContainText("n\u2019a pas pu se charger", { timeout: 20_000 });
    await expect(page.locator(".island-still")).toHaveCount(0);
    const again = loader.getByRole("button", { name: "Réessayer" });
    await expect(again).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(again).toHaveCSS("color", "rgb(11, 58, 61)");
    await page.locator("[data-place=gosier]").click();
    await expect(page.locator(".island-card")).toBeVisible();
    await page.keyboard.press("Escape");
    isCut = false;
    await again.click();
    await expect(page.locator(".island")).toHaveAttribute("data-ready", "true", { timeout: 30_000 });
    await expect(loader).toBeHidden();
  });
}

test("puts a still in the place of the map where WebGL is missing", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr");
  await scrollToView(page);
  const still = page.locator(".island-still");
  await expect(still).toBeVisible();
  await expect.poll(() => still.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain("/map/overview-portrait.webp");
  await expect(page.locator(".island-loader")).toBeHidden();
});

test("lets the map fill the screen on phones, with the places in one strip at its foot", async ({ page }) => {
  await open(page, 390, 844);
  const [view, list] = [(await page.locator(".island-view").boundingBox())!, (await page.locator(".island-list").boundingBox())!];
  expect(view.width).toBe(390);
  expect(view.height).toBeGreaterThan(700);
  // The strip takes less than a tenth of the map and ends with it.
  expect(list.height).toBeLessThan(view.height / 10);
  expect(Math.round(list.y + list.height)).toBe(Math.round(view.y + view.height));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

for (const [width, height] of [[1920, 1080], [1440, 900], [844, 390], [390, 844], [320, 640]]) {
  test(`covers the whole screen with the pictures of the chosen place at ${width}x${height}, its words inside the margins`, async ({ page }) => {
    await open(page, width, height);
    const island = page.locator(".island");
    // The map is left off line with the screen, a third of a screen down: the pictures cover the screen all the same.
    await page.evaluate(() => window.scrollTo({ top: document.querySelector(".island-view")!.getBoundingClientRect().top + window.scrollY - window.innerHeight / 3, behavior: "instant" }));
    await island.locator(".island-list").getByRole("button", { name: /La plage/ }).evaluate((button: HTMLElement) => button.click());
    await expect(island.locator(".island-card[data-shown]")).toHaveCount(1);
    const box = async (selector: string) => (await island.locator(selector).first().boundingBox())!;
    const [photos, words, list] = [await box(".island-photos"), await box(".island-words"), await box(".island-list")];
    // The picture covers the whole screen, edge to edge, over the header; the strip of places stands at its foot and
    // the words clear of the strip.
    expect(photos).toEqual({ x: 0, y: 0, width, height });
    expect(await page.evaluate(() => [[2, 2], [window.innerWidth / 2, 30], [window.innerWidth - 3, window.innerHeight / 2]].every(([x, y]) => document.elementFromPoint(x, y)?.closest(".island-card")))).toBe(true);
    expect(list.y + list.height).toBe(height);
    expect(words.y + words.height).toBeLessThanOrEqual(list.y + 0.5);
    if (width >= 1280 && height >= 700) {
      // On a wide screen the column of the map becomes two rows of five at the foot of the picture, margin to margin.
      const rows = await island.locator(".island-list li").evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().y)));
      expect(new Set(rows).size).toBe(2);
      expect(Math.round(list.width)).toBe(width);
    }
    // The page behind neither scrolls nor takes the keyboard.
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 600);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
    expect(await page.locator(".site-header").evaluate((header: HTMLElement) => header.inert)).toBe(true);
    // Every line of text keeps to the margins of the page and is never cut.
    const margin = Math.min(Math.max(16, width * 0.0333), 48);
    for (const line of await island.locator(".island-words > *").all()) {
      const text = (await line.boundingBox())!;
      expect(text.x).toBeGreaterThanOrEqual(margin - 0.5);
      expect(text.x + text.width).toBeLessThanOrEqual(width - margin + 0.5);
      expect(text.y).toBeGreaterThanOrEqual(0);
    }
    // Big enough for a finger, like everywhere else on the site.
    for (const target of await island.locator(".island-card a:not(.island-photo-credit), .island-card button").all()) expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(24);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test("turns the pictures of a place with the arrows, the keyboard or a swipe", async ({ page }) => {
  await open(page, 1440, 900);
  await scrollToView(page);
  const island = page.locator(".island");
  await island.locator(".island-list").getByRole("button", { name: /La plage/ }).click();
  const [previous, next, count, photos] = [island.getByRole("button", { name: "Photo précédente" }), island.getByRole("button", { name: "Photo suivante" }), island.locator(".island-turn"), island.locator(".island-photos")];
  await expect(count).toContainText("1 / 4");
  await expect(previous).toHaveAttribute("aria-disabled", "true");
  await next.click();
  await expect(count).toContainText("2 / 4");
  const shown = island.getByRole("img", { name: "Un restaurant sous les cocotiers, sur le sable de la plage" });
  await expect(shown).toBeInViewport({ ratio: 0.9 });
  await expect.poll(() => shown.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  await page.keyboard.press("ArrowRight");
  await expect(count).toContainText("3 / 4");
  await page.keyboard.press("ArrowRight");
  await expect(count).toContainText("4 / 4");
  await expect(next).toHaveAttribute("aria-disabled", "true");
  await photos.evaluate((element) => element.scrollTo({ left: 0, behavior: "instant" }));
  await expect(count).toContainText("1 / 4");
  // Another place starts again at its first picture; one picture alone has nothing to turn.
  await island.locator(".island-list").getByRole("button", { name: /La Soufrière/ }).click();
  await expect(count).toContainText("1 / 3");
  await expect(island.getByRole("img", { name: "Le sommet fumant de la Soufrière et une cascade dans la forêt" })).toBeInViewport({ ratio: 0.9 });
  await expect(island.getByRole("link", { name: "Voir la page des Îles de Guadeloupe" })).toHaveAttribute("href", /lesilesdeguadeloupe\.com\/decouvrir\/espaces-naturels\/le-volcan-la-soufriere\/$/);
  await island.locator(".island-list").getByRole("button", { name: /La cascade aux Écrevisses/ }).click();
  await expect(island.getByRole("img", { name: "La cascade aux Écrevisses tombe dans son bassin vert, au milieu des fougères" })).toBeVisible();
  await expect(count).toHaveCount(0);
});

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`comes back to the map from the pictures at ${width}px`, async ({ page }) => {
    await open(page, width, height);
    const island = page.locator(".island");
    await scrollToView(page);
    await expect(island).toHaveAttribute("data-ready", "true", { timeout: 30_000 });
    const place = island.locator("[data-place=gosier]");
    await place.click();
    const back = island.getByRole("button", { name: "Revenir à la carte" });
    // Its words can be read on every screen, and it is the thing on top at its own centre.
    await expect(back).toBeInViewport({ ratio: 1 });
    await expect(back).toHaveCSS("font-size", "14px");
    await back.click();
    await expect(island.locator(".island-card")).toHaveCount(0);
    await expect(island.locator("button.island-marker").first()).toBeInViewport();
    await expect(island.locator(".island-list button[aria-pressed='true']")).toHaveCount(0);
    await expect(place).toBeFocused();
  });
}

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`keeps the way back in reach when the page has scrolled past the top of the map at ${width}px`, async ({ page }) => {
    await open(page, width, height);
    const island = page.locator(".island");
    await scrollToView(page);
    await expect(island).toHaveAttribute("data-ready", "true", { timeout: 30_000 });
    for (const distance of [60, 300]) {
      await scrollToView(page);
      await page.evaluate((top) => window.scrollBy({ top, behavior: "instant" }), distance);
      await island.locator("[data-place=gosier]").evaluate((button: HTMLElement) => button.click());
      const back = island.locator(".island-back");
      // What a finger would touch at the centre of the button is the button, not the header.
      await expect.poll(() => back.evaluate((element) => {
        const { x, y, width: w, height: h } = element.getBoundingClientRect();
        return element.contains(document.elementFromPoint(x + w / 2, y + h / 2));
      })).toBe(true);
      await back.click();
      await expect(island.locator(".island-card")).toHaveCount(0);
    }
  });
}

for (const [width, height] of [[320, 568], [667, 375], [844, 390]]) {
  test(`keeps the labels over the pictures clear of each other at ${width}x${height}`, async ({ page }) => {
    await open(page, width, height);
    const island = page.locator(".island");
    for (const id of ["pointe_chateaux", "grande_vigie"]) {
      await island.locator(`[data-place=${id}]`).click();
      await island.getByRole("button", { name: "Photo suivante" }).click();
      await expect(island.locator(".island-photo-credit")).toBeVisible();
      const boxes = await Promise.all([".island-back", ".island-photo-credit", width < height ? ".island-turn" : ".island-words"].map(async (selector) => (await island.locator(selector).boundingBox())!));
      // The words never rise above the picture either.
      const [words, photos] = [(await island.locator(".island-words").boundingBox())!, (await island.locator(".island-photos").boundingBox())!];
      expect(words.y).toBeGreaterThanOrEqual(photos.y - 0.5);
      boxes.forEach((a, index) => boxes.slice(index + 1).forEach((b) => {
        const overlap = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 1;
        expect(overlap, `${id}: ${JSON.stringify([a, b])}`).toBe(false);
      }));
    }
  });
}

test("loads the map only when it comes near, and its sharp pictures only with the first dive", async ({ page }) => {
  const files: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (/^\/map\/[^/]+$/.test(pathname)) files.push(pathname);
  });
  await page.goto("/fr");
  const view = page.locator(".island-view");
  // Four screens above the map, nothing of it has been asked for.
  await view.evaluate((element) => window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - 4 * window.innerHeight, behavior: "instant" }));
  await page.waitForTimeout(1000);
  expect(files).toEqual([]);
  // One screen above it, still out of sight, it is already being built.
  await view.evaluate((element) => window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - 2 * window.innerHeight, behavior: "instant" }));
  await expect(page.locator(".island")).toHaveAttribute("data-ready", "true", { timeout: 30_000 });
  await scrollToView(page);
  await page.waitForTimeout(1000);
  expect(files).toHaveLength(5);
  expect(files.filter((file) => /satellite-4096|detail-|relief-[a-z]/.test(file))).toEqual([]);
  await page.locator("[data-place=gosier]").click();
  // The four sharp quarters, then the fine picture and the fine relief of the place, and of no other.
  await expect.poll(() => files.filter((file) => /satellite-4096|detail-gosier|relief-gosier/.test(file)).length).toBe(6);
  expect(files.filter((file) => /detail-|relief-[a-z]/.test(file))).toHaveLength(2);
});

test("gives a sharp screen the finer pictures of the island once it is in view, and an ordinary screen none", async ({ browser }) => {
  const asked = async (deviceScaleFactor: number) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor });
    const page = await context.newPage();
    const files: string[] = [];
    page.on("request", (request) => /4096/.test(request.url()) && files.push(new URL(request.url()).pathname));
    await page.goto("/fr");
    await scrollToView(page);
    await expect(page.locator(".island")).toHaveAttribute("data-ready", "true", { timeout: 30_000 });
    if (deviceScaleFactor > 1) await expect.poll(() => files.length).toBe(6);
    await page.waitForTimeout(1500);
    await context.close();
    return files.sort();
  };
  expect(await asked(1)).toEqual([]);
  expect(await asked(2)).toEqual([
    "/map/satellite-4096-00.jpg",
    "/map/satellite-4096-01.jpg",
    "/map/satellite-4096-10.jpg",
    "/map/satellite-4096-11.jpg",
    "/map/shore-4096.webp",
    "/map/terrain-4096.webp",
  ]);
});

test("names the photographer on a photograph from Wikimedia Commons", async ({ page }) => {
  await open(page, 390, 844);
  const island = page.locator(".island");
  await island.locator(".island-list").getByRole("button", { name: /La Pointe des Châteaux/ }).click();
  await expect(island.locator(".island-photo-credit")).toHaveCount(0);
  await island.getByRole("button", { name: "Photo suivante" }).click();
  const credit = island.locator(".island-card").getByRole("link", { name: "Photo : KoS, CC BY-SA 3.0" });
  await expect(credit).toHaveAttribute("href", "https://commons.wikimedia.org/wiki/File:Pointe_des_chateaux_Guadeloupe.JPG");
  // It is written on the photograph, clear of the way back.
  const [box, photo, back] = [(await credit.boundingBox())!, (await island.locator(".island-photos").boundingBox())!, (await island.locator(".island-back").boundingBox())!];
  expect(box.y).toBeGreaterThanOrEqual(photo.y);
  expect(box.y + box.height).toBeLessThanOrEqual(photo.y + photo.height);
  expect(box.y).toBeGreaterThanOrEqual(back.y + back.height);
  // The aerial crops are credited under the map, not on the photograph.
  await island.locator(".island-list").getByRole("button", { name: /Le bourg/ }).click();
  await expect(island.locator(".island-photo-credit")).toHaveCount(0);
});

test("opens the pictures of the place at the end of the dive", async ({ page }) => {
  // The other map tests ask for less motion: this one takes the dive.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/fr");
  const island = page.locator(".island");
  await island.scrollIntoViewIfNeeded();
  await expect(island).toHaveAttribute("data-ready", "true", { timeout: 30_000 });
  await island.locator(".island-list").getByRole("button", { name: /La Pointe des Châteaux/ }).click();
  const card = island.locator(".island-card");
  // Its words are there from the click, for screen readers; nobody sees them yet.
  await expect(card.locator("h3")).toHaveText("La Pointe des Châteaux");
  await expect(card).toHaveCSS("opacity", "0");
  await expect.poll(() => card.evaluate((element) => Number(getComputedStyle(element).opacity)), { timeout: 20_000 }).toBeGreaterThan(0.99);
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
});

test("shows the same map on the Situation page, before the text", async ({ page }) => {
  await open(page, 1440, 900, "/fr/situation");
  const island = page.locator(".island");
  await expect(island.locator(".island-list button")).toHaveCount(10);
  const text = page.locator("main .reading p").nth(1);
  expect((await island.boundingBox())!.y).toBeLessThan((await text.boundingBox())!.y);
  await island.getByRole("button", { name: /Le bourg/, pressed: false }).click();
  await expect(island.locator(".island-card h3")).toHaveText("Le bourg");
});

for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 720]]) {
  test(`sets the ten places one under the other on the left of the island at ${width}x${height}`, async ({ page }) => {
    await open(page, width, height);
    await page.evaluate(() => document.querySelector(".island-view")!.scrollIntoView({ behavior: "instant", block: "end" }));
    const view = (await page.locator(".island-view").boundingBox())!;
    const list = (await page.locator(".island-list").boundingBox())!;
    const hint = (await page.locator(".island-hint").boundingBox())!;
    const boxes = await page.locator(".island-list li").evaluateAll((items) => items.map((item) => item.getBoundingClientRect()).map(({ x, y, width }) => ({ x, y, width })));
    // One column on the page margin, every name starting on the same line.
    expect(new Set(boxes.map((box) => Math.round(box.x))).size).toBe(1);
    expect(new Set(boxes.map((box) => Math.round(box.y))).size).toBe(10);
    expect(Math.round(list.x)).toBe(Math.round(hint.x));
    // The column stays inside the map, in its left third, and no name is cut.
    expect(hint.y).toBeGreaterThanOrEqual(view.y);
    expect(list.y + list.height).toBeLessThanOrEqual(view.y + view.height);
    expect(list.x + list.width).toBeLessThanOrEqual(width / 3);
    expect(await page.locator(".island-list button").evaluateAll((buttons) => buttons.every((button) => button.scrollWidth <= button.clientWidth))).toBe(true);
  });
}

for (const [width, height] of [[1024, 768], [844, 390]]) {
  test(`keeps the places in one strip that slides at ${width}x${height}`, async ({ page }) => {
    await open(page, width, height);
    const tops = await page.locator(".island-list li").evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().y)));
    expect(new Set(tops).size).toBe(1);
  });
}
