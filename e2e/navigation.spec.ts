import { test, expect } from "@playwright/test";

test("redirects the bare domain to the default French locale", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/fr$/);
});

test("navigates from the home page to a unit detail page", async ({ page }) => {
  await page.goto("/fr");
  await page.locator('#gites a[href="/fr/gites/maracudja"]').click();
  await expect(page).toHaveURL(/\/fr\/gites\/maracudja$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Maracudja");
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

test("says how a stay shorter than a week is counted, without contradicting itself", async ({ page }) => {
  await page.goto("/fr/tarifs");
  await expect(page.locator("main")).not.toContainText("à la semaine uniquement");
  await expect(page.locator("main")).toContainText("Un séjour plus court se compte à la nuit.");
});

test("keeps the booking bar on screen on mobile gîte pages", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr/gites/sapotille");
  await page.mouse.wheel(0, 1500);
  await expect(page.locator(".mobile-booking-bar")).toBeInViewport();
});

test("keeps what the guest typed when sending fails", async ({ page }) => {
  // No SMTP credentials exist in the test environment, so the send always fails here.
  await page.goto("/fr/contact");
  await page.getByLabel("Nom complet").fill("Test Utilisateur");
  await page.getByLabel("E-mail").fill("test@example.com");
  await page.getByLabel("Message").fill("Ceci est un message de test pour vérifier le formulaire.");
  await page.getByRole("button", { name: "Envoyer la demande" }).click();

  await expect(page.locator("form").getByRole("alert")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByLabel("Nom complet")).toHaveValue("Test Utilisateur");
  await expect(page.getByLabel("Message")).toHaveValue(/message de test/);
});
