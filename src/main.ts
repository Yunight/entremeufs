import "./style.css";
import {
  animerArrivee,
  animerVignettes,
  endormir,
  fairePleuvoir,
  rebondir,
  refuser,
  reveiller,
} from "./animations.ts";
import { envoyer, preparerEnvoi } from "./envoi.ts";
import { type Theme, themes } from "./themes.ts";

function trouver<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Élément #${id} introuvable`);
  return element as T;
}

const formulaire = trouver<HTMLFormElement>("formulaire");
const liste = trouver("themes");
const bouton = trouver<HTMLButtonElement>("envoyer");
const erreur = trouver("erreur");
const merci = trouver("merci");
const panneau = trouver("stickers");
const encore = trouver<HTMLButtonElement>("encore");

/** Sur ordinateur le premier thème est déjà ouvert, sur téléphone on montre d'abord la liste. */
const grandEcran = window.matchMedia("(min-width: 64rem)").matches;

function afficherTheme({ entry, titre, sousTitre, invite, dessin }: Theme, i: number): string {
  return `
    <details class="theme collapse collapse-plus" name="theme" ${i === 0 && grandEcran ? "open" : ""}>
      <summary class="theme-titre collapse-title">
        <img class="theme-vignette" src="${dessin}" alt="" />
        <span id="titre-${i}">${titre}</span>
        <span class="theme-ecrit badge badge-neutral">Écrit</span>
      </summary>
      <div class="theme-contenu collapse-content">
        <img class="theme-dessin" src="${dessin}" alt="" />
        <div>
          ${sousTitre ? `<p class="theme-sous-titre" id="sous-titre-${i}">${sousTitre}</p>` : ""}
          <textarea
            class="textarea textarea-lg w-full"
            name="${entry}"
            rows="5"
            placeholder="${invite}"
            aria-labelledby="titre-${i}"
            ${sousTitre ? `aria-describedby="sous-titre-${i}"` : ""}
          ></textarea>
        </div>
      </div>
    </details>`;
}

/** Dessins collés autour du logo : place, inclinaison, largeur sur mobile (--m) et ordinateur (--d). */
const STICKERS = [
  { theme: 7, style: "left:3%; top:3%; --angle:-8deg; --m:23%; --d:36%" },
  { theme: 3, style: "right:3%; top:3%; --angle:7deg; --m:20%; --d:32%" },
  { theme: 8, style: "left:4%; bottom:4%; --angle:6deg; --m:21%; --d:30%" },
  { theme: 6, style: "right:6%; bottom:4%; --angle:-6deg; --m:14%; --d:18%" },
];

panneau.innerHTML = STICKERS.map(
  ({ theme, style }) =>
    `<span class="sticker" style="${style}"><span class="block"><img src="${themes[theme].dessin}" alt="" /></span></span>`,
).join("");

liste.innerHTML = themes.map(afficherTheme).join("");
const champs = [...liste.querySelectorAll("textarea")];

function lireReponses(): URLSearchParams | null {
  return preparerEnvoi(champs.map((champ): [string, string] => [champ.name, champ.value]));
}

function actualiser(): void {
  for (const champ of champs) {
    champ.closest("details")?.toggleAttribute("data-ecrit", champ.value.trim() !== "");
  }
  const nombre = lireReponses()?.size ?? 0;
  bouton.textContent = nombre > 1 ? `Balancer mes ${nombre} anecdotes` : "Balancer mon anecdote";
  const pretAvant = formulaire.hasAttribute("data-pret");
  formulaire.toggleAttribute("data-pret", nombre > 0);
  if (nombre > 0 && !pretAvant) rebondir(bouton);
}

function signaler(message: string): void {
  erreur.textContent = message;
  erreur.hidden = message === "";
}

formulaire.addEventListener("input", () => {
  signaler("");
  actualiser();
});

formulaire.addEventListener("submit", async (evenement) => {
  evenement.preventDefault();
  const corps = lireReponses();
  if (!corps) {
    refuser(bouton);
    signaler("Écris au moins une anecdote avant d'envoyer.");
    const premier = liste.querySelector("details[open]") ?? liste.querySelector("details");
    premier?.setAttribute("open", "");
    // Le champ n'accepte le curseur qu'une fois le thème déplié.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => premier?.querySelector("textarea")?.focus()),
    );
    return;
  }

  signaler("");
  bouton.disabled = true;
  bouton.textContent = "Envoi en cours...";
  try {
    await envoyer(corps);
    formulaire.reset();
    formulaire.hidden = true;
    merci.hidden = false;
    merci.scrollIntoView({ block: "start" });
    merci.focus({ preventScroll: true });
    void fairePleuvoir(themes.map(({ dessin }) => dessin));
  } catch {
    signaler("Ça n'est pas parti. Vérifie ta connexion et réessaie, ton texte est toujours là.");
  } finally {
    bouton.disabled = false;
    actualiser();
  }
});

encore.addEventListener("click", () => {
  merci.hidden = true;
  formulaire.hidden = false;
  liste.querySelector("summary")?.focus();
});

window.addEventListener("beforeunload", (evenement) => {
  if (lireReponses()) evenement.preventDefault();
});

animerArrivee(trouver("logo"), [...panneau.querySelectorAll<HTMLElement>(".sticker")]);
animerVignettes([...liste.querySelectorAll<HTMLElement>(".theme-vignette")]);

liste.querySelectorAll("details").forEach((details, i) => {
  const dessin = details.querySelector<HTMLElement>(".theme-dessin");
  const vignette = details.querySelector<HTMLElement>(".theme-vignette");
  if (!dessin || !vignette) return;

  // Position de la vignette juste avant l'ouverture : c'est de là que part le grand dessin.
  let depart: DOMRect | undefined;
  details.querySelector("summary")?.addEventListener("click", () => {
    depart = details.open ? undefined : vignette.getBoundingClientRect();
  });
  details.addEventListener("toggle", () => {
    if (details.open) void reveiller(dessin, themes[i].mouvement, depart);
    else endormir(dessin);
  });
});
