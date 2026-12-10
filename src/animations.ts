import { animate, hover, inView, press, stagger } from "motion";

/** Une boucle par dessin, jouée tant que le thème est ouvert. */
const MOUVEMENTS = {
  soupir: [
    { rotate: [0, -5, -5, 4, 0], y: [0, 5, 5, 0, 0] },
    { duration: 2.6, repeatDelay: 0.6 },
  ],
  envol: [{ y: [0, -14, 0], rotate: [0, 4, 0] }, { duration: 2.4 }],
  tremblement: [
    { x: [0, -5, 5, -4, 4, 0], rotate: [0, -1, 1, -1, 1, 0] },
    { duration: 0.5, repeatDelay: 1.1 },
  ],
  saut: [
    { y: [0, 3, -16, 0], scaleY: [1, 0.92, 1.05, 1] },
    { duration: 0.7, repeatDelay: 0.7 },
  ],
  fouRire: [
    { rotate: [0, -4, 4, -4, 4, 0], y: [0, -3, 0, -3, 0, 0] },
    { duration: 0.7, repeatDelay: 0.8 },
  ],
  courbette: [
    { rotate: [0, 9, 9, 0], y: [0, 4, 4, 0] },
    { duration: 1.5, repeatDelay: 1 },
  ],
  danse: [{ rotate: [-6, 6, -6], y: [0, -6, 0, -6, 0] }, { duration: 1.6 }],
  vibreur: [
    { x: [0, -3, 3, -3, 3, -3, 3, 0], rotate: [0, 2, -2, 2, -2, 2, -2, 0] },
    { duration: 0.45, repeatDelay: 1.3 },
  ],
  balancier: [{ rotate: [-7, 7, -7] }, { duration: 2.2 }],
  battement: [{ scale: [1, 1.08, 1, 1.08, 1] }, { duration: 0.9, repeatDelay: 0.6 }],
} as const;

export type Mouvement = keyof typeof MOUVEMENTS;

const RESSORT = { type: "spring", stiffness: 420, damping: 17 } as const;

/** Respecte le réglage « réduire les animations » du téléphone. */
const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** À l'arrivée : le logo se pose comme un baiser, puis les stickers se collent autour. */
export function animerArrivee(logo: HTMLElement, stickers: HTMLElement[]): void {
  if (calme) return;

  animate(
    logo,
    { scale: [1.7, 1], rotate: [-10, 0], opacity: [0, 1] },
    { ...RESSORT, stiffness: 260, opacity: { duration: 0.15 } },
  );

  // Trois boîtes emboîtées pour que colle, flottement et survol ne se marchent pas dessus.
  const images = stickers
    .map((sticker) => sticker.querySelector("img"))
    .filter((img) => img !== null);
  animate(
    images,
    { scale: [0, 1], rotate: [-40, 0] },
    { ...RESSORT, delay: stagger(0.11, { startDelay: 0.45 }) },
  );

  stickers.forEach((sticker, i) => {
    const flotteur = sticker.firstElementChild;
    if (flotteur) {
      animate(
        flotteur,
        { y: [0, -9, 0], rotate: [0, i % 2 ? 4 : -4, 0] },
        { duration: 3 + i * 0.4, repeat: Infinity, ease: "easeInOut" },
      );
    }
    const img = images[i];
    if (!img) return;
    hover(sticker, () => {
      animate(img, { scale: 1.16, rotate: i % 2 ? -8 : 8 }, RESSORT);
      return () => void animate(img, { scale: 1, rotate: 0 }, RESSORT);
    });
    press(sticker, () => {
      animate(img, { scale: 0.85 }, RESSORT);
      return () => void animate(img, { scale: 1, rotate: [0, -16, 16, -8, 0] }, { duration: 0.5 });
    });
  });
}

/** Les petits dessins de la liste se collent un par un quand ils apparaissent à l'écran. */
export function animerVignettes(vignettes: HTMLElement[]): void {
  if (calme) return;
  for (const vignette of vignettes) {
    inView(
      vignette,
      () => {
        animate(vignette, { scale: [0, 1], rotate: [-35, 0] }, { ...RESSORT, delay: 0.05 });
      },
      { amount: 0.4 },
    );
  }
}

type Boucle = ReturnType<typeof animate>;
const boucles = new WeakMap<HTMLElement, Boucle>();

/** Le dessin saute de sa place dans le titre jusqu'à sa grande taille, puis prend vie. */
export async function reveiller(
  dessin: HTMLElement,
  mouvement: Mouvement,
  depart?: DOMRect,
): Promise<void> {
  if (calme) return;
  endormir(dessin);

  const arrivee = dessin.getBoundingClientRect();
  const origine = depart?.width
    ? {
        x: [depart.x + depart.width / 2 - (arrivee.x + arrivee.width / 2), 0],
        y: [depart.y + depart.height / 2 - (arrivee.y + arrivee.height / 2), 0],
        scale: [depart.height / arrivee.height, 1],
      }
    : { scale: [0.6, 1] };
  const entree = animate(dessin, origine, { type: "spring", stiffness: 260, damping: 18 });
  boucles.set(dessin, entree);
  await entree;

  // Le thème a pu être refermé pendant l'entrée.
  if (boucles.get(dessin) !== entree) return;
  const [images, reglages] = MOUVEMENTS[mouvement];
  boucles.set(
    dessin,
    animate(dessin, { ...images }, { ...reglages, repeat: Infinity, ease: "easeInOut" }),
  );
}

export function endormir(dessin: HTMLElement): void {
  const boucle = boucles.get(dessin);
  if (!boucle) return;
  boucles.delete(dessin);
  boucle.cancel();
}

/** Le bouton rebondit quand il devient utile. */
export function rebondir(bouton: HTMLElement): void {
  if (calme) return;
  animate(bouton, { scale: [1, 1.07, 1], rotate: [0, -1.5, 0] }, { duration: 0.4 });
}

/** Le bouton dit non quand il n'y a rien à envoyer. */
export function refuser(bouton: HTMLElement): void {
  if (calme) return;
  animate(bouton, { x: [0, -8, 8, -6, 6, 0] }, { duration: 0.4 });
}

/** Après l'envoi : les dessins s'envolent à travers l'écran. */
export async function fairePleuvoir(dessins: string[]): Promise<void> {
  if (calme) return;
  const pluie = document.createElement("div");
  pluie.className = "pluie";
  pluie.ariaHidden = "true";
  const volants = [...dessins, ...dessins].map((src) => {
    const img = new Image();
    img.src = src;
    img.alt = "";
    img.style.left = `${Math.random() * 100 - 8}%`;
    return img;
  });
  pluie.append(...volants);
  document.body.append(pluie);

  await Promise.all(
    volants.map((img) =>
      animate(
        img,
        {
          y: [0, -window.innerHeight * 1.5],
          rotate: [0, Math.random() * 120 - 60],
          scale: [0.6, 1.1],
        },
        { duration: 1.4 + Math.random(), delay: Math.random() * 0.9, ease: [0.2, 0.7, 0.4, 1] },
      ),
    ),
  );
  pluie.remove();
}
