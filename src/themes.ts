import amities from "./dessins/amities.webp";
import coeur from "./dessins/coeur.webp";
import dates from "./dessins/dates.webp";
import droles from "./dessins/droles.webp";
import evjf from "./dessins/evjf.webp";
import ex from "./dessins/ex.webp";
import orgasme from "./dessins/orgasme.webp";
import trompe from "./dessins/trompe.webp";
import voisins from "./dessins/voisins.webp";
import voyage from "./dessins/voyage.webp";

import type { Mouvement } from "./animations.ts";

export type Theme = {
  /** Identifiant de la question dans le Google Form. Ne change pas, sinon la réponse se perd. */
  entry: string;
  titre: string;
  sousTitre?: string;
  /** Exemple affiché dans le champ vide. */
  invite: string;
  dessin: string;
  /** Façon dont le dessin bouge quand le thème est ouvert. */
  mouvement: Mouvement;
};

export const themes: Theme[] = [
  {
    entry: "entry.401669386",
    titre: "Les exs de la muerte",
    invite: "Alors, il a fait quoi ?",
    dessin: ex,
    mouvement: "soupir",
  },
  {
    entry: "entry.695544094",
    titre: "Découverte incongrue de l'orgasme",
    sousTitre: "Je veux des anecdotes drôles de comment tu as découvert ton premier orgasme lol",
    invite: "C'était où, quand, comment ?",
    dessin: orgasme,
    mouvement: "envol",
  },
  {
    entry: "entry.1863399356",
    titre: "Pires anecdotes de voisins",
    invite: "Qu'est-ce qu'ils ont encore fait ?",
    dessin: voisins,
    mouvement: "tremblement",
  },
  {
    entry: "entry.1534524869",
    titre: "Pires anecdotes d'EVJF",
    sousTitre: "C'est pas vrmt girl girl finalement",
    invite: "À quel moment ça a dérapé ?",
    dessin: evjf,
    mouvement: "saut",
  },
  {
    entry: "entry.644777763",
    titre: "Vos anecdotes drôles",
    sousTitre: "Hontes, bourdes, etc.",
    invite: "La honte de ta vie, c'était quoi ?",
    dessin: droles,
    mouvement: "fouRire",
  },
  {
    entry: "entry.2024434875",
    titre: "Les pires dates",
    invite: "À quel moment t'as voulu partir ?",
    dessin: dates,
    mouvement: "courbette",
  },
  {
    entry: "entry.1260479307",
    titre: "Les amitiés toxiques",
    sousTitre: "Le pire vice de tes potes, les crasses entre copines",
    invite: "Elle t'a fait quoi ?",
    dessin: amities,
    mouvement: "danse",
  },
  {
    entry: "entry.1944700679",
    titre: "Comment j'ai découvert qu'il me trompait",
    sousTitre: "Anecdotes insolites svp",
    invite: "Comment tu l'as grillé ?",
    dessin: trompe,
    mouvement: "vibreur",
  },
  {
    entry: "entry.1918765281",
    titre: "Ma pire anecdote de voyage",
    invite: "Ça s'est passé où ?",
    dessin: voyage,
    mouvement: "balancier",
  },
  {
    entry: "entry.2064852059",
    titre: "Vos courriers du cœur",
    sousTitre: "Raconte-nous ton problème ma puce",
    invite: "Dis-nous tout",
    dessin: coeur,
    mouvement: "battement",
  },
];
