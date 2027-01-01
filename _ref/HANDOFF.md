# Passation — site Les Eaux Bleues : carte, nom, logo (30/12/2026, soir)

Branche : `claude/busy-fermat-w2yfpj` (dernier état poussé). **Ne pas pousser sur `main` sans l'accord explicite du propriétaire. Pas de PR sans demande.**
Lire d'abord `_ref/STATUS.md` (journal des problèmes, causes et solutions) et `AGENTS.md`.

## Où en est la carte
- `components/IslandMap.tsx` : carte 3D (three.js, `lib/map3d/scene.ts`), bande de 9 lieux, survol de la route au clic.
- Au clic (depuis le 01/01/2027) : la plongée, puis les photos du lieu prennent toute la carte, bord à bord (`components/PlacePhotos.tsx`, liste `photos` dans `content/placeCards.ts`) ; le texte reste dans les marges. Ajouter une photo = un fichier dans `public/map/photos/` et une ligne dans `photos`.
- La photo couvre toute la carte sur tous les écrans ; texte et bande des lieux sont posés dessus. « Revenir à la carte » en haut à droite (ou Échap).
- La plongée (vue rapprochée) a été supprimée à la demande du propriétaire.
- Relief fin dans les plongées (01/01/2027) : un carré de relief IGN à 14 m par lieu (`public/map/relief-<id>.bin.gz`, `content/mapRelief.ts`, `_ref/carte/scripts/relief_lieux.py`), rivage et fonds mesurés, hauteurs à l'échelle vraie. Détail, mesures et limites : dernière section de `_ref/STATUS.md`.
- Passe « photoréaliste » (30/12) : relief, lumière, ombres portées et fonds marins viennent de l'IGN RGE ALTI ; vue à 45° sur ordinateur. Détail, limites et ce qui n'est pas fait (bâtiments en volume) : dernière section de `_ref/STATUS.md`.

- Essai « crépuscule » en place (routes dorées, lumières qui roulent, arcs de distance au survol, épingles blanches). La version de jour à routes bleues est le commit 4200547. Le propriétaire a choisi le crépuscule (30/12/2026).


## Nom, textes et logo (30/12, soir)
- La résidence s'appelle **Les Eaux Bleues** (`content/business.ts`). Le texte du propriétaire a été relu ligne par ligne et remis là où il manquait (phrase du propriétaire en tête de chaque fiche de la carte, `.island-lead`).
- « Gîtes » remplacé par « appartements » dans tout le texte lu par le visiteur (FR et EN). Gardés exprès : les mots des clients dans deux avis, les adresses `/gites/...`, l'ancre `#gites`, le champ `gite` du formulaire.
- Logo : le propriétaire a refusé un premier tour (`_ref/logo/`), puis choisi **A** du second (`_ref/logo/tour-2/`, `gen.py` le reconstruit). Il est en place : `public/brand/logo-eaux-bleues.svg` et `-light.svg`, en-tête, pied de page, logo 3D (`lib/logo3d/paths.ts`, `palette.ts`, `shoreShader.ts`). Ce qui fait le niveau attendu par le propriétaire est écrit dans `_ref/STATUS.md` (sceau, lettres fines, histoire avec quelqu'un, astuce de la ligne d'eau, courbes douces, un accent).
- Aperçu Vercel : chaque envoi sur la branche lance trois constructions (projets `pde`, `pde-dyz9`, `pieddsleau`) ; grouper les envois.

## Ce qui reste à faire
1. Photos : la cascade et le bourg n’ont qu’une photo. Droits des 7 photos envoyées le 01/01/2027 : confirmés par le propriétaire le jour même.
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
