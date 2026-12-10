# Page « Raconte ton anecdote », Entre Meufs Podcast

10 décembre 2026. Validé sur maquette, puis complété avec le logo et les dessins de l'Instagram.

## But

Remplacer le Google Form comme porte d'entrée des anecdotes. Les auditrices arrivent surtout au
téléphone, depuis le lien de la bio Instagram.

## Approches envisagées

1. **La page envoie dans le Google Form existant (retenu).** Les réponses restent au même endroit,
   la page est un simple site statique, sans serveur ni abonnement. Limite : Google ne renvoie pas
   d'accusé de réception lisible, donc la page détecte une panne réseau mais pas un formulaire fermé.
2. **Base de données dédiée.** Utile pour modérer ou trier sur le site, mais il faut un serveur et
   un espace d'administration.
3. **Google Form intégré en iframe.** Rapide, mais impossible à mettre aux couleurs du podcast.

## Ce que fait la page

- Panneau rose avec le logo, puis les 10 thèmes en gros titres dépliables, un dessin par thème.
- On peut répondre à plusieurs thèmes, tout part en un seul envoi.
- Rien n'est obligatoire, mais il faut au moins une anecdote pour envoyer.
- États prévus : champ vide, envoi en cours, panne réseau (le texte est conservé), merci.
- Le texte en cours n'est jamais enregistré sur l'appareil, pour rester anonyme sur un téléphone
  partagé. Une alerte prévient si on quitte la page avant d'envoyer.

## Identité

- Rose du logo `#FF66C4`, rose pâle `#FFE5F5`, noir `#141114`, blanc. Le rose du Google Form
  (`#FF61F7`) jurait à côté du logo, celui du logo l'emporte.
- Titres en Anton (proche d'Impact, absent des téléphones), sous-titres en Playfair Display italique.
  Polices embarquées, aucun appel à Google Fonts.
- Logo : fichier original du podcast, seul le fond rose est rendu transparent.
- Dessins : détourés en stickers à partir des vidéos Instagram, un par thème.
- Animations avec Motion : le logo se pose comme un baiser, les stickers se collent, chaque dessin a
  son mouvement quand son thème est ouvert, et tous s'envolent après l'envoi. Tout est coupé si le
  téléphone demande de réduire les animations.
- Un seul thème clair.

## Modifier la page

- Thèmes, sous-titres, dessins : `src/themes.ts`. Chaque thème porte l'identifiant `entry.…` de sa
  question dans le Google Form.
- Adresse du formulaire : `src/envoi.ts`.
- Mouvements des dessins : `src/animations.ts`.

## Mise en ligne

GitHub Pages : https://yunight.github.io/entremeufs/. Chaque envoi sur la branche `main` relance les
tests puis publie la page. En cas de changement de domaine, mettre à jour les balises `og:` dans
`index.html`.
