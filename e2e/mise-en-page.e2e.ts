import {
  attendreRienQuiDeborde,
  couperGoogle,
  DATES,
  expect,
  EXS,
  ouvrir,
  test,
  theme,
} from "./outils.ts";

/** Textes « difficiles » : ceux qui ont déjà cassé la page ou pourraient le faire. */
const TEXTES_PIEGES = {
  "mot sans fin": "fdffffffffffffffffazdafd".repeat(40),
  "lien collé": `https://www.instagram.com/p/${"C0dE".repeat(30)}/?igsh=${"x".repeat(80)}`,
  emojis: "😭🤡💔🚩".repeat(60),
  "beaucoup de lignes": Array.from({ length: 40 }, (_, i) => `Ligne ${i + 1}`).join("\n"),
  "long texte normal": "Alors il m'a dit qu'il passait la soirée chez sa mère. ".repeat(40),
};

test("rien ne dépasse de l'écran au chargement", async ({ page }) => {
  await page.goto("./");
  await attendreRienQuiDeborde(page);
});

test("rien ne dépasse de l'écran, quel que soit le thème ouvert", async ({ page }) => {
  await page.goto("./");
  const nombre = await page.locator("#themes details").count();
  for (let i = 0; i < nombre; i++) {
    await ouvrir(page, i);
    await attendreRienQuiDeborde(page);
  }
});

for (const [nom, texte] of Object.entries(TEXTES_PIEGES)) {
  test(`le champ reste dans sa colonne et montre tout le texte : ${nom}`, async ({ page }) => {
    await page.goto("./");
    const { champ, details } = await ouvrir(page, DATES);
    const hauteurVide = (await champ.boundingBox())?.height ?? 0;
    await champ.fill(texte);

    await attendreRienQuiDeborde(page);
    const [boite, colonne] = await Promise.all([
      champ.boundingBox(),
      details.locator(".theme-contenu").boundingBox(),
    ]);
    expect(boite && colonne).toBeTruthy();
    expect(boite!.x + boite!.width).toBeLessThanOrEqual(colonne!.x + colonne!.width + 1);

    // Le champ grandit au lieu d'afficher une barre de défilement interne.
    await expect
      .poll(() => champ.evaluate((c) => c.scrollHeight - c.clientHeight))
      .toBeLessThanOrEqual(2);
    if (texte.length > 600) expect(boite!.height).toBeGreaterThan(hauteurVide);
  });
}

test("rien ne dépasse quand plusieurs thèmes sont remplis et le brouillon repris", async ({
  page,
}) => {
  await page.goto("./");
  for (const i of [EXS, DATES]) {
    const { champ } = await ouvrir(page, i);
    await champ.fill(TEXTES_PIEGES["mot sans fin"]);
  }
  await page.reload();
  await expect(theme(page, EXS).champ).toHaveValue(TEXTES_PIEGES["mot sans fin"]);
  await attendreRienQuiDeborde(page);
});

test("les zones à toucher font au moins 44 px", async ({ page, isMobile }) => {
  test.skip(!isMobile, "seulement au doigt");
  await page.goto("./");
  await ouvrir(page, EXS);
  const cibles = page.locator("#themes summary, main .btn:visible, main footer a");
  for (const cible of await cibles.all()) {
    const boite = await cible.boundingBox();
    expect(boite, await cible.innerText()).toBeTruthy();
    expect
      .soft(boite!.height, `hauteur de « ${await cible.innerText()} »`)
      .toBeGreaterThanOrEqual(44);
    expect
      .soft(boite!.width, `largeur de « ${await cible.innerText()} »`)
      .toBeGreaterThanOrEqual(44);
  }
});

test("ouvrir un thème laisse son titre à sa place", async ({ page }) => {
  await page.goto("./");
  await ouvrir(page, EXS);
  const { titre } = theme(page, DATES);
  // Le titre au milieu de l'écran, comme en faisant défiler la liste. Tout en haut de la page,
  // rien ne peut compenser le thème qui se referme au-dessus.
  await titre.evaluate((el) => el.scrollIntoView({ block: "center" }));
  const avant = (await titre.boundingBox())!.y;
  await titre.click();
  await expect(theme(page, DATES).champ).toBeVisible();
  expect(Math.abs((await titre.boundingBox())!.y - avant)).toBeLessThanOrEqual(2);
});

test("en écrivant au clavier, la barre d'envoi ne cache pas la ligne en cours", async ({
  page,
}) => {
  await page.goto("./");
  const { champ } = await ouvrir(page, EXS);
  await champ.click();
  for (let i = 0; i < 25; i++) await page.keyboard.type(`ligne ${i}\n`);

  const [boite, barre] = await Promise.all([
    champ.boundingBox(),
    page.locator(".envoi").boundingBox(),
  ]);
  const ecran = page.viewportSize()!.height;
  // Le bas du champ (où l'on écrit) est à l'écran et au-dessus de la barre.
  expect(boite!.y + boite!.height).toBeLessThanOrEqual(ecran + 1);
  if (barre!.y < ecran) expect(boite!.y + boite!.height).toBeLessThanOrEqual(barre!.y + 1);
});

test("avec les animations, rien ne dépasse non plus", async ({ browser }, info) => {
  const context = await browser.newContext({ ...info.project.use, reducedMotion: "no-preference" });
  const envois = await couperGoogle(context);
  const page = await context.newPage();
  await page.goto("./");
  await page.waitForTimeout(1500);
  await attendreRienQuiDeborde(page);
  const { champ } = await ouvrir(page, DATES);
  await champ.fill("une anecdote");
  await page.locator("#envoyer").click();
  await expect(page.locator("#merci")).toBeVisible();
  // Pendant la pluie de dessins.
  await page.waitForTimeout(300);
  await attendreRienQuiDeborde(page);
  expect(envois).toHaveLength(1);
  await context.close();
});
