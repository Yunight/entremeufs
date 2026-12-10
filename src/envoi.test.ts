import { afterEach, expect, test, vi } from "vite-plus/test";
import { envoyer, FORMULAIRE, preparerEnvoi } from "./envoi.ts";
import { themes } from "./themes.ts";

afterEach(() => {
  vi.unstubAllGlobals();
});

test("ne garde que les champs remplis, sans les espaces autour", () => {
  const corps = preparerEnvoi([
    ["entry.1", "  mon ex \n"],
    ["entry.2", "   "],
    ["entry.3", ""],
  ]);
  expect([...(corps ?? [])]).toEqual([["entry.1", "mon ex"]]);
});

test("renvoie null quand tout est vide", () => {
  expect(preparerEnvoi([["entry.1", " \n "]])).toBeNull();
});

test("conserve accents, emojis et retours à la ligne", () => {
  const texte = "Il s'appelait Léo & j'ai dit « non » 💖\nFin.";
  expect(preparerEnvoi([["entry.1", texte]])?.get("entry.1")).toBe(texte);
});

test("poste au Google Form sans cookie ni page d'origine", async () => {
  const fetch = vi.fn(async () => new Response());
  vi.stubGlobal("fetch", fetch);
  const corps = new URLSearchParams({ "entry.1": "x" });
  await envoyer(corps);
  expect(fetch).toHaveBeenCalledWith(
    FORMULAIRE,
    expect.objectContaining({
      method: "POST",
      body: corps,
      credentials: "omit",
      referrerPolicy: "no-referrer",
    }),
  );
});

test("laisse remonter une panne réseau", async () => {
  vi.stubGlobal("fetch", () => Promise.reject(new TypeError("Failed to fetch")));
  await expect(envoyer(new URLSearchParams({ "entry.1": "x" }))).rejects.toThrow();
});

test("chaque thème pointe vers une question différente", () => {
  expect(themes).toHaveLength(10);
  expect(new Set(themes.map((t) => t.entry)).size).toBe(10);
});
