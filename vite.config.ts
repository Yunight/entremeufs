import { createHash } from "node:crypto";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite-plus";
import { stickersHtml, themesHtml } from "./src/rendu.ts";

/** Écrit les thèmes dans la page à la construction : au chargement, rien n'apparaît après coup. */
const themesDansLaPage: Plugin = {
  name: "themes-dans-la-page",
  transformIndexHtml: {
    order: "pre",
    handler: (html) =>
      html.replace("<!-- stickers -->", stickersHtml).replace("<!-- themes -->", themesHtml),
  },
};

function empreinte(code: string): string {
  return `'sha256-${createHash("sha256").update(code).digest("base64")}'`;
}

/**
 * Politique de sécurité (CSP), en balise car GitHub Pages ne permet pas d'en-têtes. Le navigateur
 * n'exécute que les scripts du site et ceux, écrits dans la page, dont l'empreinte est calculée ici ;
 * les anecdotes ne peuvent partir que vers le Google Form. Seulement à la construction : en
 * développement, le rechargement à chaud de Vite serait bloqué.
 */
const securite: Plugin = {
  name: "securite",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler: (html) => {
      const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, code]) => code);
      const attributs = [...html.matchAll(/\son[a-z]+="([^"]*)"/g)].map(([, code]) => code);
      const regles = [
        "default-src 'none'",
        `script-src 'self' ${scripts.map(empreinte).join(" ")} 'unsafe-hashes' ${attributs.map(empreinte).join(" ")}`,
        // Les positions des stickers sont écrites dans la page (`style="…"`).
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src https://docs.google.com",
        "form-action 'self'",
        "base-uri 'none'",
        "object-src 'none'",
      ];
      return html.replace(
        /<meta charset="UTF-8" \/>/,
        (charset) =>
          `${charset}\n    <meta http-equiv="Content-Security-Policy" content="${regles.join("; ")}" />`,
      );
    },
  },
};

export default defineConfig({
  base: "./",
  plugins: [themesDansLaPage, tailwindcss(), securite],
  fmt: {},
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
});
