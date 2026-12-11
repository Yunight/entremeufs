import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, EXS, ouvrir, test } from "./outils.ts";

/** Vérification automatique d'accessibilité (contrastes, noms des boutons, structure…). */
async function verifier(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    // Piège à robots : caché exprès aux lecteurs d'écran, hors écran.
    .exclude(".piege")
    .analyze();
  const resume = violations.map(
    ({ id, help, nodes }) => `${id} (${help}) : ${nodes.map((n) => n.target.join(" ")).join(", ")}`,
  );
  expect(resume).toEqual([]);
}

test("la page au chargement", async ({ page }) => {
  await page.goto("./");
  await verifier(page);
});

test("un thème ouvert avec son message d'erreur", async ({ page }) => {
  await page.goto("./");
  await ouvrir(page, EXS);
  await page.locator("#envoyer").click();
  await expect(page.locator(".theme-erreur").first()).not.toBeEmpty();
  await verifier(page);
});

test("le merci après l'envoi", async ({ page }) => {
  await page.goto("./");
  await (await ouvrir(page, EXS)).champ.fill("anecdote");
  await page.locator("#envoyer").click();
  await expect(page.locator("#merci")).toBeVisible();
  await verifier(page);
});

test("la modale de la BD", async ({ page }) => {
  await page.goto("./?bd");
  await expect(page.locator("#bd")).toHaveAttribute("open", "", { timeout: 4000 });
  await verifier(page);
});
