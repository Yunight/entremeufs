import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite-plus";
import { FORMULAIRE } from "./src/envoi.ts";
import { stickersHtml, themesHtml } from "./src/rendu.ts";

/** Écrit les thèmes dans la page à la construction : au chargement, rien n'apparaît après coup. */
const themesDansLaPage: Plugin = {
  name: "themes-dans-la-page",
  transformIndexHtml: {
    order: "pre",
    handler: (html) =>
      html
        .replace("%FORMULAIRE%", FORMULAIRE)
        .replace("<!-- stickers -->", stickersHtml)
        .replace("<!-- themes -->", themesHtml),
  },
};

export default defineConfig({
  base: "./",
  plugins: [themesDansLaPage, tailwindcss()],
  fmt: {},
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
});
