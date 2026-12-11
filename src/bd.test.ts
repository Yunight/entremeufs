import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { doitAfficherBd, retenirChoixBd } from "./bd.ts";

const JOUR = 24 * 60 * 60 * 1000;
const AVANT = new Date(2026, 11, 11, 12).getTime();

beforeEach(() => {
  const stockage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (cle: string) => stockage.get(cle) ?? null,
    setItem: (cle: string, valeur: string) => stockage.set(cle, valeur),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test("s'affiche à la première visite avant la sortie, jour de sortie compris", () => {
  expect(doitAfficherBd(AVANT, "", true)).toBe(true);
  expect(doitAfficherBd(new Date(2027, 1, 4, 23, 59).getTime(), "", true)).toBe(true);
});

test("ne s'affiche plus après le jour de sortie", () => {
  expect(doitAfficherBd(new Date(2027, 1, 5, 0, 1).getTime(), "", true)).toBe(false);
});

test("« Plus tard » la fait revenir 3 jours après", () => {
  retenirChoixBd("plus-tard", AVANT);
  expect(doitAfficherBd(AVANT + 2 * JOUR, "", true)).toBe(false);
  expect(doitAfficherBd(AVANT + 3 * JOUR, "", true)).toBe(true);
});

test("« Je réserve » la fait disparaître pour de bon", () => {
  retenirChoixBd("reserve", AVANT);
  expect(doitAfficherBd(AVANT + 30 * JOUR, "", true)).toBe(false);
});

test("s'affiche quand même si le stockage est bloqué", () => {
  vi.stubGlobal("localStorage", {
    getItem: () => {
      throw new Error("bloqué");
    },
    setItem: () => {
      throw new Error("bloqué");
    },
  });
  retenirChoixBd("reserve", AVANT);
  expect(doitAfficherBd(AVANT, "", true)).toBe(true);
});

test("reste fermée pour tout le monde tant qu'elle n'est pas ouverte à toutes", () => {
  expect(doitAfficherBd(AVANT, "", false)).toBe(false);
  expect(doitAfficherBd(AVANT, "?autre=1", false)).toBe(false);
});

test("`?bd` l'ouvre toujours, même après un choix ou après la sortie", () => {
  retenirChoixBd("reserve", AVANT);
  expect(doitAfficherBd(AVANT, "?bd", false)).toBe(true);
  expect(doitAfficherBd(new Date(2027, 5, 1).getTime(), "?x=1&bd=1", false)).toBe(true);
});
