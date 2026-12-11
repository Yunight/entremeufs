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
  expect(doitAfficherBd(AVANT)).toBe(true);
  expect(doitAfficherBd(new Date(2027, 1, 4, 23, 59).getTime())).toBe(true);
});

test("ne s'affiche plus après le jour de sortie", () => {
  expect(doitAfficherBd(new Date(2027, 1, 5, 0, 1).getTime())).toBe(false);
});

test("« Plus tard » la fait revenir 3 jours après", () => {
  retenirChoixBd("plus-tard", AVANT);
  expect(doitAfficherBd(AVANT + 2 * JOUR)).toBe(false);
  expect(doitAfficherBd(AVANT + 3 * JOUR)).toBe(true);
});

test("« Je réserve » la fait disparaître pour de bon", () => {
  retenirChoixBd("reserve", AVANT);
  expect(doitAfficherBd(AVANT + 30 * JOUR)).toBe(false);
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
  expect(doitAfficherBd(AVANT)).toBe(true);
});
