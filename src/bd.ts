/** Lien du bouton « Je réserve ». Provisoire : la fiche Google Livres, en attendant la précommande. */
export const RESERVATION =
  "https://books.google.fr/books/about/L_Amour_c_est_quoi_ce_bordel_Histoires_v.html?id=Qm03EgAAQBAJ&redir_esc=y";

/**
 * `false` : la modale ne s'ouvre qu'avec `?bd` dans l'adresse (yunight.github.io/entremeufs/?bd),
 * pour la montrer sans l'imposer à tout le monde. `true` : elle s'ouvre pour toutes les visiteuses.
 */
export const POUR_TOUS = false;

/** La modale s'arrête le lendemain de la sortie, à minuit (heure de l'appareil). */
const FIN = new Date(2027, 1, 5).getTime();
const PLUS_TARD_MS = 3 * 24 * 60 * 60 * 1000;
/** Laisse le logo et les stickers se poser avant d'ouvrir la modale. */
export const DELAI_OUVERTURE_MS = 1500;

// Préfixée : toutes les pages de yunight.github.io partagent le même stockage.
const CLE = "entremeufs-bd";

type Choix = { choix: "reserve" | "plus-tard"; date: number };

function lireChoix(): Choix | null {
  try {
    return JSON.parse(localStorage.getItem(CLE) ?? "null");
  } catch {
    return null;
  }
}

/**
 * `?bd` dans l'adresse l'ouvre à chaque fois, sans tenir compte de la date ni des choix passés.
 * Sinon, seulement si elle est ouverte à toutes, et avant la sortie. « Je réserve » la fait
 * disparaître pour de bon, « Plus tard » pour 3 jours.
 */
export function doitAfficherBd(
  maintenant = Date.now(),
  adresse = location.search,
  pourTous = POUR_TOUS,
): boolean {
  if (new URLSearchParams(adresse).has("bd")) return true;
  if (!pourTous || maintenant >= FIN) return false;
  const souvenir = lireChoix();
  if (souvenir?.choix === "reserve") return false;
  if (souvenir?.choix === "plus-tard") return maintenant - souvenir.date >= PLUS_TARD_MS;
  return true;
}

export function retenirChoixBd(choix: Choix["choix"], maintenant = Date.now()): void {
  try {
    localStorage.setItem(CLE, JSON.stringify({ choix, date: maintenant }));
  } catch {
    // Stockage bloqué : la modale reviendra à la prochaine visite, tant pis.
  }
}
