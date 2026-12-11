import { type BrowserContext, expect, type Page, test as base } from "@playwright/test";

/** Adresse qu'un test essaie de contacter pour vérifier que la CSP la bloque. */
export const ESPION = "https://example.com/espion";

/** Ce que la page a posté au Google Form pendant le test. */
export type Envois = URLSearchParams[];

/** À appeler sur tout nouveau contexte de navigateur : rien ne part chez Google. */
export async function couperGoogle(context: BrowserContext): Promise<Envois> {
  const envois: Envois = [];
  await context.route("https://docs.google.com/**", async (route) => {
    envois.push(new URLSearchParams(route.request().postData() ?? ""));
    await route.fulfill({ status: 200, body: "" });
  });
  await context.route("https://books.google.fr/**", (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: "<title>BD</title>" }),
  );
  return envois;
}

/**
 * Chaque test :
 * - n'envoie jamais rien au vrai Google Form ni à Google Livres : les envois sont gardés dans `envois` ;
 * - échoue si la page affiche une erreur JavaScript.
 */
export const test = base.extend<{ envois: Envois }>({
  // Automatique : installé pour chaque test, même s'il ne regarde pas les envois.
  envois: [
    async ({ context }, use) => {
      await use(await couperGoogle(context));
    },
    { auto: true },
  ],
  page: async ({ page }, use) => {
    const erreurs: string[] = [];
    page.on("pageerror", (erreur) => erreurs.push(erreur.message));
    page.on("console", (message) => {
      const { url } = message.location();
      // Provoqués exprès : pannes d'envoi au Google Form, envoi bloqué par la CSP (securite.e2e.ts).
      const attendu = url.startsWith("https://docs.google.com/") || message.text().includes(ESPION);
      if (message.type() === "error" && !attendu) {
        erreurs.push(`${message.text()} ${url}`);
      }
    });
    await use(page);
    expect(erreurs, "erreurs JavaScript dans la page").toEqual([]);
  },
});

export { expect };

/** Index des thèmes utilisés dans les tests (voir `src/themes.ts`). */
export const EXS = 0;
export const DATES = 5;

export function theme(page: Page, index: number) {
  const details = page.locator("#themes details").nth(index);
  return {
    details,
    titre: details.locator("summary"),
    champ: details.locator("textarea"),
    erreur: details.locator(".theme-erreur"),
  };
}

/** Ouvre un thème s'il est fermé (sur ordinateur, le premier est déjà ouvert). */
export async function ouvrir(page: Page, index: number) {
  const t = theme(page, index);
  if (!(await t.details.evaluate((d: HTMLDetailsElement) => d.open))) await t.titre.click();
  await expect(t.champ).toBeVisible();
  return t;
}

/**
 * Rien ne doit sortir de l'écran sur les côtés : la page ne défile qu'en hauteur.
 * Renvoie les éléments fautifs, pour un message d'échec lisible.
 */
export async function debordements(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const largeur = document.documentElement.clientWidth;
    const fautifs: string[] = [];
    if (document.documentElement.scrollWidth > largeur + 1) {
      fautifs.push(`page : ${document.documentElement.scrollWidth}px pour ${largeur}px d'écran`);
    }
    for (const el of document.body.querySelectorAll<HTMLElement>("*")) {
      // Coupés exprès : le panneau rose rogne ses stickers, le piège à robots est hors écran.
      if (el.closest(".affiche, .piege, .pluie, dialog:not([open])")) continue;
      const { left, right, width, height } = el.getBoundingClientRect();
      if (!width || !height) continue;
      if (right > largeur + 1 || left < -1) {
        const nom = el.id
          ? `#${el.id}`
          : `${el.tagName.toLowerCase()}.${[...el.classList].join(".")}`;
        fautifs.push(`${nom} : de ${Math.round(left)} à ${Math.round(right)}px`);
      }
    }
    return fautifs;
  });
}

export async function attendreRienQuiDeborde(page: Page) {
  await expect
    .poll(() => debordements(page), { message: "éléments qui dépassent de l'écran" })
    .toEqual([]);
}
