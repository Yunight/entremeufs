/** Adresse de réception du Google Form. Les réponses arrivent dans le formulaire habituel. */
export const FORMULAIRE =
  "https://docs.google.com/forms/d/e/1FAIpQLSe5WK9A7P8hrWibNHE1w6syBEPUZsdVeipEJHR5uDr79BIHag/formResponse";

const DELAI_MAX_MS = 20_000;

/** Ne garde que les champs vraiment remplis. Renvoie `null` s'il n'y a rien à envoyer. */
export function preparerEnvoi(reponses: Iterable<[string, string]>): URLSearchParams | null {
  const corps = new URLSearchParams();
  for (const [entry, texte] of reponses) {
    if (texte.trim()) corps.set(entry, texte.trim());
  }
  return corps.size > 0 ? corps : null;
}

/**
 * Envoie au Google Form. Google n'autorise pas la lecture de sa réponse (`no-cors`) : la promesse
 * échoue en cas de panne réseau, mais ne peut pas signaler un formulaire fermé.
 * Ni cookie ni page d'origine ne sont transmis, pour que l'envoi reste anonyme.
 */
export async function envoyer(corps: URLSearchParams): Promise<void> {
  await fetch(FORMULAIRE, {
    method: "POST",
    mode: "no-cors",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    body: corps,
    signal: AbortSignal.timeout(DELAI_MAX_MS),
  });
}
