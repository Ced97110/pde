import { test, expect } from "@playwright/test";

test("redirects the bare domain to the default French locale", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/fr$/);
});

test("navigates from the home page to a unit detail page", async ({ page }) => {
  await page.goto("/fr");
  await page.getByRole("link", { name: /Voir les appartements.*Sans passer par le récit/ }).click();
  await expect(page).toHaveURL(/\/fr\/gites$/);
  await page.locator('.units-grid a[href="/fr/gites/maracudja"]').click();
  await expect(page).toHaveURL(/\/fr\/gites\/maracudja$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Maracudja");
  await page.getByRole("link", { name: "Retour aux appartements" }).click();
  await expect(page).toHaveURL(/\/fr\/gites$/);
});

test("booking from a gîte opens the reservation with that gîte chosen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/fr/gites/carambole");
  await page.locator('a[href="/fr/reservation?unit=carambole"]', { hasText: "Réserver" }).first().click();
  await expect(page).toHaveURL(/\/fr\/reservation\?unit=carambole$/);
  await expect(page.locator(".stay-notes h2")).toHaveText("Carambole");
  const days = page.locator(".stay-day:not([disabled])");
  await days.nth(10).click();
  await days.nth(17).click();
  await page.getByRole("button", { name: "Voir les appartements" }).click();
  await expect(page).toHaveURL(/unit=carambole$/);
  await expect(page.locator(".stay-offer").first()).toHaveAttribute("data-chosen", "true");
  await expect(page.locator("#summary")).toContainText("Carambole");
});

for (const route of ["/fr/tarifs", "/fr/galerie", "/fr/situation", "/fr/avis"]) {
  test(`offers the booking at the foot of ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator("main .book-cta").getByRole("link", { name: "Réserver" })).toHaveAttribute("href", "/fr/reservation");
  });
}

test("lets by the week only, on the pricing page and in the calendar", async ({ page }) => {
  await page.goto("/fr/tarifs");
  await expect(page.locator("main")).toContainText("Location à la semaine uniquement");
  await expect(page.locator("main")).not.toContainText("3 nuits");

  await page.goto("/fr/reservation");
  const days = page.locator(".stay-day:not([disabled])");
  await days.nth(10).click();
  await expect(page.locator(".stay-hint")).toContainText("une semaine plus tard");
  // Three nights later is not a departure: the choice starts again from that day.
  await days.nth(13).click();
  await expect(page.locator(".stay-day[aria-pressed='true']")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Voir les appartements" })).toBeDisabled();
  await days.nth(27).click();
  await expect(page.locator(".stay-hint")).toContainText("14 nuits");
  await expect(page.getByRole("button", { name: "Voir les appartements" })).toBeEnabled();
});

test("refuses an address that asks for a stay of three nights", async ({ page }) => {
  await page.goto("/fr/reservation");
  const arrival = await page.locator(".stay-day:not([disabled])").nth(10).getAttribute("data-day");
  const departure = await page.locator(".stay-day:not([disabled])").nth(13).getAttribute("data-day");
  await page.goto(`/fr/reservation?arrival=${arrival}&departure=${departure}&adults=2&children=0`);
  await expect(page.locator(".stay-bar")).toHaveCount(0);
  await expect(page.locator(".stay-picker")).toBeVisible();
});

test("offers the booking in the header of the inner pages, not on the home page nor in the reservation", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const book = page.getByRole("banner").locator(".header-book");
  await page.goto("/fr/tarifs");
  await expect(book).toHaveAttribute("href", "/fr/reservation");
  const [button, disc] = await Promise.all([book.boundingBox(), page.getByRole("banner").locator(".menu-trigger").boundingBox()]);
  expect(disc!.x - (button!.x + button!.width)).toBeGreaterThanOrEqual(12);
  await page.goto("/fr/gites/maracudja");
  await expect(book).toHaveAttribute("href", "/fr/reservation?unit=maracudja");
  for (const route of ["/fr", "/fr/reservation"]) {
    await page.goto(route);
    await expect(book).toHaveCount(0);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr/tarifs");
  await expect(book).toBeHidden();
});

test("asks for the dates of a question with two calendars", async ({ page }) => {
  await page.goto("/fr/contact");
  await expect(page.getByLabel("Arrivée (facultatif)")).toHaveAttribute("type", "date");
  await expect(page.getByLabel("Départ (facultatif)")).toHaveAttribute("type", "date");
});
