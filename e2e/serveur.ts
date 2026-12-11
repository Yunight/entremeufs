/**
 * Sert `dist` comme GitHub Pages : sous /entremeufs/ (ou à la racine, voir `PREFIXE`), avec une vraie 404 pour un fichier absent.
 * Une adresse écrite en dur depuis la racine (« /favicon.png ») échoue donc ici comme en ligne.
 */
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const DOSSIER = join(import.meta.dirname, "..", "dist");
/** `/entremeufs/` comme sur GitHub Pages, ou `/` comme sur un domaine à soi (E2E_PREFIXE=/). */
const PREFIXE = process.env.E2E_PREFIXE ?? "/entremeufs/";
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".svg": "image/svg+xml",
};

createServer(async (requete, reponse) => {
  const chemin = decodeURIComponent(new URL(requete.url ?? "/", "http://x").pathname);
  if (!chemin.startsWith(PREFIXE)) {
    reponse.writeHead(404).end();
    return;
  }
  let fichier = normalize(join(DOSSIER, chemin.slice(PREFIXE.length)));
  if (!fichier.startsWith(DOSSIER)) {
    reponse.writeHead(403).end();
    return;
  }
  if (chemin.endsWith("/")) fichier = join(fichier, "index.html");
  try {
    const contenu = await readFile(fichier);
    reponse.writeHead(200, {
      "content-type": TYPES[extname(fichier)] ?? "application/octet-stream",
    });
    reponse.end(contenu);
  } catch {
    reponse.writeHead(404).end();
  }
}).listen(Number(process.env.PORT ?? 4173));
