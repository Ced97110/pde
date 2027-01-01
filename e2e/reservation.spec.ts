import { test, expect, type Page } from "@playwright/test";
import { addDays, addMonths, todayInGuadeloupe } from "../lib/stay";

// The tenth of the month after next: always ahead of today, always inside the calendar.
const ARRIVAL = `${addMonths(todayInGuadeloupe().slice(0, 7), 2)}-10`;
const DEPARTURE = addDays(ARRIVAL, 7);
const address = (adults: number, children = 0) => `/fr/reservation?arrival=${ARRIVAL}&departure=${DEPARTURE}&adults=${adults}&children=${children}`;
const panel = (page: Page) => page.getByRole("dialog", { name: "Choisir les dates et le nombre de personnes" });
const day = (page: Page, iso: string) => page.locator(`[data-day="${iso}"]:visible`);

async function openPanel(page: Page) {
  // The button leads to the page itself before React has hydrated.
  await page.goto("/fr", { waitUntil: "networkidle" });
  await page.locator(".hero").getByRole("button", { name: "Réserver" }).click();
  await expect(panel(page)).toBeVisible();
}

for (const [width, height] of [[1440, 900], [1024, 768], [390, 844], [360, 640], [844, 390]]) {
  test(`opens the button into a calendar that stays on the screen at ${width}x${height}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    await openPanel(page);
    const box = (await panel(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.y).toBeGreaterThanOrEqual(112);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    const submit = panel(page).getByRole("button", { name: "Voir les appartements" });
    await submit.scrollIntoViewIfNeeded();
    await expect(submit).toBeInViewport();
    await expect(submit).toBeDisabled();
    expect(await panel(page).evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  });
}

test("grows out of the button, and folds back into it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openPanel(page);
  await expect.poll(() => panel(page).evaluate((el) => el.getAnimations().length)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(panel(page)).toHaveCount(0);
  await expect(page.locator(".hero-book")).toBeFocused();
  await page.locator(".hero-book").click();
  await expect(panel(page)).toBeVisible();
  await page.mouse.click(20, 500);
  await expect(panel(page)).toHaveCount(0);
});

for (const width of [1440, 390]) {
  test(`goes from the hero to the apartments, then to a request, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await openPanel(page);
    while ((await day(page, ARRIVAL).count()) === 0) await panel(page).getByRole("button", { name: "Mois suivant" }).click();
    await day(page, ARRIVAL).click();
    await day(page, DEPARTURE).click();
    await panel(page).getByRole("button", { name: "Ajouter un enfant" }).click();
    await panel(page).getByRole("button", { name: "Voir les appartements" }).click();

    await expect(page).toHaveURL(address(2, 1));
    await expect(page.locator(".stay-bar")).toContainText("7 nuits");
    await expect(page.locator(".stay-bar")).toContainText("2 adultes, 1 enfant");
    await expect(page.locator(".stay-offer")).toHaveCount(3);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    await page.getByRole("button", { name: "Choisir Sapotille" }).click();
    await expect(page.locator("#summary")).toContainText("Total estimé");
    await page.getByRole("button", { name: "Continuer" }).locator("visible=true").last().click();
    const title = page.getByRole("heading", { name: "Vos coordonnées" });
    await expect(title).toBeFocused();
    // Under the white header, not behind it.
    expect((await title.boundingBox())!.y).toBeGreaterThanOrEqual(76);
    await page.getByLabel("Nom complet").fill("Test Utilisateur");
    await page.getByLabel("E-mail").fill("test@example.com");
    await page.getByRole("button", { name: "Envoyer la demande" }).click();
    // No SMTP credentials exist in the test environment, so the send always fails here, and keeps what was typed.
    await expect(page.locator("form").getByRole("alert")).toContainText("0690 50 34 58");
    await expect(page.getByLabel("Nom complet")).toHaveValue("Test Utilisateur");
  });
}

test("asks for enough beds before going on", async ({ page }) => {
  await page.goto(address(6), { waitUntil: "networkidle" });
  const next = page.locator("#summary").getByRole("button", { name: "Continuer" });
  await page.getByRole("button", { name: "Choisir Sapotille" }).click();
  await expect(page.locator("#summary")).toContainText("Encore 2 personnes à loger.");
  await expect(next).toBeDisabled();
  await page.getByRole("button", { name: "Choisir Carambole" }).click();
  await expect(next).toBeEnabled();
  await page.getByRole("button", { name: "Retirer Carambole" }).click();
  await expect(next).toBeDisabled();
});

test("puts the apartments that take everyone first", async ({ page }) => {
  await page.goto(address(4));
  await expect(page.locator(".stay-offer h3").last()).toHaveText("Carambole");
  await page.goto(address(2));
  await expect(page.locator(".stay-offer h3").first()).toHaveText("Carambole");
});

test("changes the dates on the page, and keeps the chosen apartment", async ({ page }) => {
  await page.goto(address(2), { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Choisir Maracudja" }).click();
  await page.getByRole("button", { name: "Modifier" }).click();
  await day(page, ARRIVAL).click();
  await day(page, addDays(ARRIVAL, 14)).click();
  await page.getByRole("button", { name: "Voir les appartements" }).click();
  await expect(page.locator(".stay-bar")).toContainText("14 nuits");
  await expect(page.locator(".stay-offer").first()).toContainText("Remise long séjour : -5 %");
  await expect(page.getByRole("button", { name: "Retirer Maracudja" })).toBeVisible();
});

test("offers the calendar when the address holds no possible stay", async ({ page }) => {
  for (const query of ["", "?arrival=2020-01-01&departure=2020-01-08&adults=2"]) {
    await page.goto(`/fr/reservation${query}`);
    await expect(page.getByRole("button", { name: "Voir les appartements" })).toBeDisabled();
    await expect(page.locator(".stay-offer")).toHaveCount(0);
  }
});

test("walks the calendar with the arrows", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openPanel(page);
  const today = todayInGuadeloupe();
  await expect(day(page, today)).toBeFocused();
  for (const [key, step] of [["ArrowRight", 1], ["ArrowDown", 8], ["ArrowDown", 15], ["ArrowDown", 22], ["ArrowDown", 29], ["ArrowDown", 36], ["ArrowLeft", 35]] as const) {
    await page.keyboard.press(key);
    await expect(day(page, addDays(today, step))).toBeFocused();
  }
});

for (const width of [1440, 768, 390, 320]) {
  test(`keeps the reservation page inside the screen at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(address(2, 1), { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Choisir Sapotille" }).click();
    await page.getByRole("button", { name: "Modifier" }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}
