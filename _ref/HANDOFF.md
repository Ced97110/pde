# Passation — site Les Eaux Bleues (31/12/2026, fin de journée)

Branche de travail : `claude/practical-archimedes-mv9ult`, tout est poussé. **Son code est identique à `main`** ; seuls les documents de `_ref/` diffèrent (`git diff origin/main -- . ':(exclude)_ref'` est vide).
**Ne pas pousser sur `main` sans l'accord explicite du propriétaire. Pas de PR sans demande.** Chaque envoi sur une branche lance trois constructions Vercel : grouper les envois.
Lire d'abord : `AGENTS.md` (ce Next.js a des différences, lire `node_modules/next/dist/docs/` avant d'écrire du code), puis ce fichier, puis dans `_ref/STATUS.md` les sections dont on a besoin (journal des problèmes, causes, solutions).

## Ce qui s'est passé aujourd'hui, en bref
Le propriétaire a essayé une page d'ouverture `/descente` en six versions successives : descente sur une vue aérienne, puis sur la carte 3D existante ; film monté de ses photos (il a refusé une vidéo générée par IA : « des vraies vidéos, pas des vidéos IA ») ; carte de face ; hero avec photo et chute déclenchée au premier défilement ; chute jusqu'à la mer avec transition vers la première photo ; nuages remis. Puis il a tranché :

> « au final on ne gardera que la carte topographique dans une section »

et a choisi de **retirer l'ouverture**. La page et tout son code sont supprimés. La carte reste telle quelle dans sa section de la page d'accueil (`components/IslandMap.tsx`, `lib/map3d/`).

## État exact
- Rien de l'ouverture ne reste dans le code. Pour la retrouver : commit `f4d34bf` de cette branche (dernier état complet : hero, chute avec nuages et vitesse jusqu'à la mer, film de photos avec pause).
- Gardé comme trace dans `_ref/descente/` : les images de chaque essai, le plan Veo abandonné (`veo/`), et les 19 photos envoyées par le propriétaire (`materiel/`).
- **Ces 19 photos ne doivent pas être publiées** : leur origine et leur licence sont inconnues (question posée trois fois, sans réponse ; plusieurs ont l'allure de banque d'images, une portait un filigrane Dreamstime et n'a pas été gardée).
- Les sections de `_ref/STATUS.md` intitulées « The opening… » décrivent du code qui n'existe plus. Leurs pièges restent vrais et utiles si on y revient (voir plus bas).

## À faire en premier
1. **Demander au propriétaire ce qu'il veut de la carte dans sa section**, s'il veut y changer quelque chose. Pendant les essais il a aimé : la carte vue de face et centrée, la chute vertigineuse avec nuages et effet de vitesse. Ces deux choses n'existent plus dans le code (elles étaient propres à l'ouverture) ; ne pas les remettre sans qu'il le demande. Question posée en fin de session, sans réponse : par « dans une section », pense-t-il à la section actuelle de la page d'accueil ou à un autre emplacement ?
2. Les points ouverts de la carte, du nom et du logo : liste ci-dessous, inchangée.

## Pièges appris aujourd'hui (détail dans STATUS)
- Carte 3D : une commande appelée à chaque image ne doit pas remettre l'horloge de la scène à zéro (`previous`), sinon une carte au repos ne se redessine plus.
- Le site met `scroll-behavior: smooth` : dans un script de test, `window.scrollTo(0, y)` est un défilement doux, que tout autre défilement annule. Utiliser `window.scrollTo({ top, behavior: "instant" })` ou la molette (`page.mouse.wheel`).
- Captures d'écran : ne jamais cacher avec `display: none` un élément qui donne sa hauteur à la page (le défilement retombe à 0) ; utiliser `visibility`.
- `next start` ne sert pas un fichier ajouté à `public/` après son démarrage ; un second `pnpm start` échoue en silence si le port est pris : arrêter `next-server` par son numéro (`pgrep -f next-server`) avant de relancer.
- Après avoir supprimé une route : `.next/types` garde ses types et `tsc` échoue ; reconstruire (`pnpm build`) les régénère.
- Rendu logiciel de la session : une capture prend des secondes, donc un instant bref (une transition) ne se photographie pas en mouvement ; figer la position (mouvement réduit, défilement instantané) et photographier à l'arrêt. Aucune fluidité n'a jamais été mesurée sur un vrai appareil.
- Un contrôle par une autre voie a trouvé trois erreurs dans un résultat déjà annoncé comme fait (la « chute jusqu'à la mer » n'atteignait pas la mer) : regarder le résultat figé, pas seulement en mouvement, avant de l'annoncer.

## Ses règles de travail (à respecter sans les lui redemander)
- Répondre en français, court, avec des images du résultat ; chercher la cause en profondeur plutôt qu'ajouter en largeur.
- Il avance par essais : « essayons cela et au fur et à mesure j'apporterai des suggestions ». Livrer vite une version qu'il peut voir, puis ajuster ; ne pas sur-construire avant son retour.
- Pas d'image ni de vidéo générée par IA sur le site.
- Sous-agents : exécution à Sonnet, animations et dessin à Opus, la session principale supervise et regarde elle-même les images ; quatre à la fois au plus ; un seul contrôle indépendant par travail, après avoir tout prouvé soi-même.
- Ne pas relancer un test qui a déjà passé ; ne tester que ce qui a changé.
- Écrire dans `_ref/STATUS.md` chaque problème, sa cause et sa solution avant de finir.

---

# Rappel — carte, nom, logo (écrit le 30/12/2026, toujours valable)

(Section écrite le 30/12 ; ce travail est depuis sur `main`. Toujours valable.)
Lire d'abord `_ref/STATUS.md` (journal des problèmes, causes et solutions) et `AGENTS.md`.

## Où en est la carte
- `components/IslandMap.tsx` : carte 3D (three.js, `lib/map3d/scene.ts`), bande de 9 lieux, survol de la route au clic.
- Au clic : une fiche (`.island-card`) avec photo, nom, résumé (`content/placeCards.ts`, FR/EN), temps et distance, lien vers la page du lieu sur lesilesdeguadeloupe.com.
- Téléphone (< 768 px) : fiche AU-DESSUS de la carte (`.island-stage` en colonne), photo en grand 2:1, nom écrit sur la photo, croix pour revenir. Ordinateur : fiche dans le coin haut gauche de la carte.
- La plongée (vue rapprochée) a été supprimée à la demande du propriétaire.
- Passe « photoréaliste » (30/12) : relief, lumière, ombres portées et fonds marins viennent de l'IGN RGE ALTI ; vue à 45° sur ordinateur. Détail, limites et ce qui n'est pas fait (bâtiments en volume) : dernière section de `_ref/STATUS.md`.

- Essai « crépuscule » en place (routes dorées, lumières qui roulent, arcs de distance au survol, épingles blanches). La version de jour à routes bleues est le commit 4200547. Le propriétaire a choisi le crépuscule (30/12/2026).


## Nom, textes et logo (30/12, soir)
- La résidence s'appelle **Les Eaux Bleues** (`content/business.ts`). Le texte du propriétaire a été relu ligne par ligne et remis là où il manquait (phrase du propriétaire en tête de chaque fiche de la carte, `.island-lead`).
- « Gîtes » remplacé par « appartements » dans tout le texte lu par le visiteur (FR et EN). Gardés exprès : les mots des clients dans deux avis, les adresses `/gites/...`, l'ancre `#gites`, le champ `gite` du formulaire.
- Logo : le propriétaire a refusé un premier tour (`_ref/logo/`), puis choisi **A** du second (`_ref/logo/tour-2/`, `gen.py` le reconstruit). Il est en place : `public/brand/logo-eaux-bleues.svg` et `-light.svg`, en-tête, pied de page, logo 3D (`lib/logo3d/paths.ts`, `palette.ts`, `shoreShader.ts`). Ce qui fait le niveau attendu par le propriétaire est écrit dans `_ref/STATUS.md` (sceau, lettres fines, histoire avec quelqu'un, astuce de la ligne d'eau, courbes douces, un accent).
- Aperçu Vercel : chaque envoi sur la branche lance trois constructions (projets `pde`, `pde-dyz9`, `pieddsleau`) ; grouper les envois.

## Ce qui reste à faire
1. Photos : 3 fiches gardent une vue aérienne provisoire — bourg, ecrevisses, soufriere. Le propriétaire doit envoyer l'image dans la conversation (liens dans `_ref/carte/photos.md`). Installer en 960x640 dans `public/map/photos/<id>.jpg`, corriger le texte `alt` dans `content/placeCards.ts`.
2. Liens Îles de Guadeloupe : 7 adresses jamais ouvertes (trouvées par moteur de recherche), 6 en anglais ; aucune pour gosier et malendure. Le propriétaire doit dire si elles s'ouvrent ; lui demander les adresses françaises.
3. Question posée, sans réponse : sur ordinateur, sortir aussi la fiche de la carte pour que la route ne passe jamais dessous ?
4. Demande d'origine non satisfaite : AFFICHER la page du site des Îles de Guadeloupe dans la carte (seul un lien existe). Impossible à tester depuis une session (voir pièges).
5. Crédits des photographes : affichés sur la photo (fait). Reste à lire sur Commons l'auteur de gosier, grande_vigie et bains_jaunes, puis compléter `credit` dans `content/placeCards.ts`. Avant mise en ligne : personnes reconnaissables sur la photo des Bains Jaunes, vérifier résumés et avis d'accès auprès du propriétaire.
6. Jamais vérifié : rendu et fluidité sur un vrai téléphone (carte et logo 3D).
7. Logo : demander au vendeur de la police Neo Saphion si la licence couvre l'usage en logo ; aucune recherche de logos ressemblants n'a été faite. L'icône d'onglet `app/icon.svg` est un autre dessin, non touché : question posée au propriétaire, sans réponse.
8. Questions posées, sans réponse : garder ou non mes résumés sous la phrase du propriétaire dans les fiches ; « 50 min » pour la Basse-Terre ; distance à vol d'oiseau au toucher sur téléphone ; limiter les lumières des villes aux zones bâties d'OpenStreetMap ; deux des trois projets Vercel sont-ils des doublons ; renommer ou non les adresses `/gites/`.

## Pièges connus
- Wikimedia : téléchargements automatiques refusés (429) ; ne pas insister. lesilesdeguadeloupe.com : robots.txt interdit les agents Claude, ne rien y charger.
- La session ne peut pas envoyer l'e-mail du propriétaire à un site ; il lance lui-même la commande avec `!`.
- Artifact d'essai (privé) : https://claude.ai/artifact/1pL4vdimXZmm1raGL9krca — slug `069bb543-423f-4cfd-8823-eaf6e6f14d4b`. Ses sources étaient dans le scratchpad (perdu à la fin de session) : le reconstruire depuis `globals.css` (bloc `.island`), `scene.ts`, `content/` si besoin. Dans un artifact : pas de `target="_blank"`, pas d'iframe d'un autre site.
- Tests : `pnpm exec playwright test -c pw.local.config.ts e2e/journey.spec.ts -g "..."` (construit et lance le site tout seul ; sans `-c pw.local.config.ts` le navigateur n'est pas trouvé). Ne lancer que les tests de ce qui a changé. WebGL sans écran : `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`. Arrêter l'ancien serveur avant d'en lancer un nouveau, sinon on teste une vieille version.
- Sous-agents : Sonnet par règle ; Opus seulement pour le dessin (le second tour du logo l'a utilisé). Dire au sous-agent d'écrire dans un seul dossier et de regarder ses rendus.
- Répondre en français, court, avec des images du résultat.
