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
- États prévus : champ vide (l'erreur s'affiche sous le champ), envoi en cours, panne réseau (le
  texte est conservé), merci.
- Le texte en cours est gardé sur l'appareil (`localStorage`), car l'alerte « tu quittes la page » ne
  marche pas sur iPhone. Pour rester discret sur un téléphone partagé, il est effacé à l'envoi ou
  avec « Tout effacer », et n'est jamais réaffiché après 24 h.
- Au doigt, ouvrir un thème (ou toucher son sticker) le fait monter en haut de l'écran et ouvre
  le clavier dans son champ : titre, dessin et champ restent visibles au-dessus du clavier (le
  dessin rapetisse sur les écrans peu hauts). À la souris, le titre touché reste en place, même si
  un autre thème se referme au-dessus.
- Pendant qu'on écrit : le champ grandit avec le texte, les dessins s'arrêtent de bouger et, au
  doigt, le bouton d'envoi ne suit plus l'écran (avec le clavier ouvert, il cachait le texte).
- Un piège à robots (champ invisible `website`) bloque l'envoi s'il est rempli. Il est vidé aussitôt,
  pour qu'une vraie personne piégée par une extension puisse réessayer. Il n'arrête pas un robot qui
  posterait directement au Google Form : c'est pour ça que l'adresse n'est pas dans le HTML.
- Les stickers du haut ouvrent leur thème, à la souris ou au doigt. Au clavier, on passe par la liste.

## Annonce de la BD

- Pour l'instant, elle ne s'ouvre qu'avec `?bd` dans l'adresse
  (https://yunight.github.io/entremeufs/?bd), pour la montrer sans l'imposer. Pour l'ouvrir à toutes
  les visiteuses : `POUR_TOUS = true` dans `src/bd.ts`. Elle s'arrête alors après le jour de sortie
  (4 février 2027) ; avec `?bd`, elle continue.
- Une fois par jour au plus sur un même appareil (jour du calendrier) : le jour où elle s'est
  affichée est gardé dans le navigateur (`localStorage`, clé `entremeufs-bd`), quelle que soit la
  façon de la fermer. Pour la revoir le jour même : une fenêtre de navigation privée.
- « Je réserve » ouvre le lien dans un nouvel onglet, et la modale ne revient plus sur cet appareil.
- Elle s'ouvre 1,5 s après l'arrivée (le temps que le logo se pose), jamais par-dessus quelqu'un
  qui a déjà commencé à écrire.
- Style « case de BD » : rose bordé de noir avec une ombre pleine, trois dessins qui dépassent, la
  date en tampon noir.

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

- Thèmes, sous-titres, dessins : `src/themes.ts`. Ils sont écrits dans la page à la construction
  (`src/rendu.ts`), pour que rien ne bouge au chargement. Chaque thème porte l'identifiant `entry.…` de sa
  question dans le Google Form.
- Adresse du formulaire : `src/envoi.ts`.
- Ouverture à toutes (`POUR_TOUS`), lien « Je réserve », date de fin et règle « une fois par jour » de l'annonce de la BD : `src/bd.ts`.
  Textes et dessins de la modale : `index.html` (`#bd`).
- Mouvements des dessins : `src/animations.ts`.

## Sécurité et confidentialité

- Aucun service tiers : polices et images sont servies par le site, sans traceur ni statistiques.
  Seul le Google Form reçoit quelque chose (testé).
- Politique de sécurité (CSP) ajoutée à la construction (`vite.config.ts`) : seuls les scripts du
  site s'exécutent, et la page ne peut rien envoyer ailleurs qu'au Google Form. GitHub Pages ne
  permettant pas d'en-têtes, elle est en balise `<meta>` (l'interdiction d'être affiché dans un
  cadre ne peut donc pas être posée).
- Rien de ce qu'écrit une personne n'est réinjecté dans la page comme du HTML.
- L'envoi part sans cookie ni page d'origine. Google voit tout de même l'adresse IP de l'envoi,
  comme pour tout Google Form : « anonyme » veut dire que le podcast ne sait pas qui écrit.
- Le Google Form doit rester sans connexion obligatoire ni collecte d'adresse mail : s'il en
  demandait une, les envois échoueraient sans que la page puisse le voir.
- Sur GitHub, seule l'étape de publication a le droit de publier ; celle qui installe les paquets
  et lance les tests est en lecture seule.

## Tests

- `pnpm test` : la logique (envoi, brouillon, règles de la modale), en quelques millisecondes.
- `pnpm test:e2e` : la page construite, dans de vrais navigateurs, sur 4 tailles d'écran (ordinateur,
  petit ordinateur, téléphone, petit téléphone de 320 px), plus Safari sur iPhone sur GitHub. Rien
  ne part au vrai Google Form. Les tests vérifient :
  - que rien ne dépasse de l'écran sur les côtés, avec des textes pièges (mot sans fin, lien collé,
    emojis, 40 lignes), chaque thème ouvert, la modale ouverte et pendant les animations ;
  - que le champ reste dans sa colonne et grandit au lieu de défiler ;
  - les parcours : envoi, envoi vide, panne réseau, piège à robots, brouillon, « Tout effacer »,
    clavier, stickers, modale de la BD ;
  - les zones à toucher (44 px minimum), le focus dans les fenêtres, l'accessibilité (axe) ;
  - qu'aucune erreur JavaScript ni fichier introuvable n'apparaît.
- Le site de test est servi sous `/entremeufs/` comme sur GitHub Pages, et aussi à la racine
  (`E2E_PREFIXE=/`) comme sur un sous-domaine.
- Sur GitHub, ces tests tournent avant chaque mise en ligne (rien n'est publié s'ils échouent) et
  sur chaque autre branche.

## Mise en ligne

GitHub Pages : https://yunight.github.io/entremeufs/. Chaque envoi sur la branche `main` relance les
tests puis publie la page.

En cas de changement de domaine (sous-domaine du site du podcast, par exemple) : les adresses de la
page sont relatives, elle marche telle quelle (testé). Seules les balises `og:` d'`index.html`
(aperçu du lien sur Instagram, WhatsApp…) doivent porter la nouvelle adresse. Les brouillons et les
choix faits dans la modale, gardés par le navigateur, ne suivent pas d'un domaine à l'autre.
