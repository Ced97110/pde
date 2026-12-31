# Passation — 31/12/2026, fin de journée : l'ouverture est retirée

Le propriétaire a essayé plusieurs versions de la page d'ouverture `/descente` (chute sur la carte, film de photos), puis a décidé : « au final on ne gardera que la carte topographique dans une section ». La page et tout son code sont supprimés ; le code de la branche `claude/practical-archimedes-mv9ult` est identique à `main` (seul `_ref/` diffère). La carte reste dans sa section de la page d'accueil. Pour retrouver l'ouverture : commit f4d34bf. Détail : dernière section de `_ref/STATUS.md`.
**Tout ce qui suit dans la première passation ci-dessous (« une journée à Sainte-Anne ») est périmé** ; la seconde (carte, nom, logo) reste valable, avec ses questions ouvertes.
Toujours sans réponse : l'origine des 19 photos envoyées (`_ref/descente/materiel/`), à ne pas publier.

---

# Passation — page d'ouverture `/descente` : une journée à Sainte-Anne (31/12/2026, fin de session)

Branche : `claude/practical-archimedes-mv9ult`, tout est poussé. **Ne pas pousser sur `main` sans l'accord explicite du propriétaire. Pas de PR sans demande.** Chaque envoi lance trois constructions Vercel : grouper les envois.
Lire d'abord : `AGENTS.md`, puis les trois sections « The opening » à la fin de `_ref/STATUS.md` (problèmes, causes, solutions), puis les images `_ref/descente/ordinateur.jpg` et `telephone.jpg` (la page telle qu'elle est).

## Ce que le propriétaire a dit, dans l'ordre (ses mots)
1. Neuf retours sur la première version (délicatesse, 60 images par seconde, photos du site, agents de studio…) : les quatre premiers sont faits, voir plus bas.
2. « La bulle est ringarde. Cela manque de profondeur dans le message que nous essayons de transmettre. »
3. Il a donné le message : sa proposition de valeur entière (« Résidence Les Eaux Bleues, Guadeloupe — Directement sur la plus belle plage de l'île… », le texte de `content/dictionaries/fr.ts`, avec « Ce qui vous attend » et « Les activités »).
4. Il a envoyé 20 photos « pour intégrer dans notre plan actuel comme matériel ».
5. « je dois tester », puis « je ne vois pas les photos que je viens de partager avec toi » : il regardait l'aperçu, où elles n'étaient pas encore. Elles y sont maintenant. **Il n'a pas encore dit ce qu'il pense de la nouvelle page.**

## Dernier état (31/12, cinquième passe — lire STATUS « fifth pass »)
- Le propriétaire : « tire parti de la carte qui existe déjà », plus de bulle (l'éclat du soleil), de nuage ni de « coquillages » (les flocons de nuage). Fait : les deux écrans aériens sont la carte 3D existante, dont le défilement mène la plongée jusqu'à la plage ; puis les photos. Plus rien de calculé sauf la nuit. Images : `_ref/descente/carte-ordinateur.jpg`, `carte-telephone.jpg`. Les lignes ci-dessous qui parlent de vue aérienne, de nuages ou d'éclat du soleil sont périmées.
- Ensuite il a demandé une vidéo Veo, puis l'a refusée : « des vraies vidéos, pas des vidéos IA », et a choisi un film monté avec ses photos. Fait : après l'atterrissage la page défile seule (bouton Pause, un geste suspend 4 s), fondu simple entre photos. Le dossier `_ref/descente/veo/` est abandonné. Détail : STATUS, dernière section.
- Puis : carte de face et centrée, effet de vitesse de la chute remis (sans nuage ni anneau) ; puis nouveau parcours « essayons » : hero avec une photo, le premier défilement déclenche la chute automatique jusqu'à l'atterrissage, puis le film. Lenis retiré. Il a dit qu'il donnera ses suggestions au fur et à mesure. Détail : trois dernières sections de STATUS.
- Il n'a pas encore vu cette version.

## Où en est la page
- Adresse : `/fr/descente` et `/en/descente`. La page d'accueil n'est pas touchée, aucun lien n'y mène.
- 11 écrans, ses mots en grand sur ses photos : du ciel (l'archipel), la plage du bourg vue d'en haut, le matin, le lagon, la plage, la base nautique, les restaurants, le marché, l'allée (« Directement sur la plage »), le coucher de soleil sur la Basse-Terre, la nuit. Puis la carte 3D au crépuscule et le choix d'un appartement.
- Plus aucun objet inventé (bulle, goutte, coquillage, étoile, anneau, particules). Seuls calculs : l'éclat du soleil au premier écran, les nuages, la nuit (photo de la terrasse assombrie).
- Fichiers : `lib/descent/timeline.ts` (rythme, 8 tests), `lib/descent/scene.ts` (`SHOTS` = les photos et leur point de cadrage, `ZOOM`, `PUSH`), `lib/descent/shaders.ts` (vue aérienne, `shot()` pour une photo, fondu, nuage et lumière), `content/descent.ts` (textes FR/EN), `components/Descent.tsx`, `components/Arrival.tsx`, bloc `.descent` à la fin de `app/globals.css`, `e2e/descent.spec.ts` (3 tests).
- Photos : `public/images/descente/*.jpg` (1600 px), plus `ouverture.jpg` et `ouverture-portrait.jpg` (la première image de la scène, servie dans le HTML). Les 19 photos reçues sont entières dans `_ref/descente/materiel/`.
- Faits des neuf premiers retours : la suite après le dernier écran (bouton « Voir l'île » au centre, et continuer à défiler y mène) ; le son retiré entièrement ; la première peinture non vide ; le texte cinq fois plus grand (5,625 rem, 4,6875 rem sur téléphone).

## À faire en premier
1. **Lui demander son avis sur la nouvelle page** (aperçu Vercel de la branche, `/fr/descente`). C'est le premier essai sur du vrai matériel : rien n'a jamais tourné sur une vraie carte graphique ni un vrai téléphone.
2. **Licence des photos** : question posée deux fois, sans réponse. Six photos de la page viennent de son envoi (lagon, plage, nautique, restaurants, marche, soir) ; plusieurs ont l'allure de banque d'images, certaines montrent des baigneurs. La 20e (panneau « Sainte-Anne ») portait un filigrane Dreamstime d'essai gratuit et n'a pas été gardée. Rien vers `main` avant sa réponse.
3. Les retours encore ouverts, à reprendre sur la nouvelle chaîne : la délicatesse du rendu ; 60 images par seconde et plus, mesurées ; le relief IGN et les textures pour les deux écrans aériens ; des agents spécialisés (3D motion engineer, creative technologist WebGL/Three.js, artiste d'environnement/photogrammétrie) qui collaborent « comme dans un grand studio », sur des tâches en profondeur et non en largeur. Ils ne sont pas lancés : attendre son essai pour savoir quoi creuser.

## Défauts connus de la page
- Au milieu d'un fondu les deux photos se superposent (double exposition visible).
- La nuit est une photo de jour assombrie : il n'y a pas de photo de nuit.
- Sur téléphone, une phrase dont un mot dépasse l'écran (« Directement », « Langoustes ») est réduite à la taille qui tient ; le propriétaire avait demandé de ne pas réduire le facteur 5 sans lui demander : le lui dire.
- Les 11 photos sont chargées avant que « Commencer » se réveille (environ 3 Mo).
- Textes de la session, à relire par lui : la deuxième ligne du carton (« Du ciel jusqu'à votre porte, puis une journée à Sainte-Anne. »), tout l'anglais, les trois couleurs d'appartement (`unitColours`).
- Vérifiés le 31/12 (session suivante, détail dans STATUS « fourth pass ») : la page sans WebGL, le mouvement réduit, `/en/descente`, le retour depuis un appartement. Un défaut corrigé : sans WebGL sur téléphone, trois phrases dépassaient l'écran.
- Trois photos reçues pourraient remplir les fiches de la carte sans vraie photo : `14-soufriere`, `02-eglise` ou `10-place-bourg` (bourg), `18-grande-vigie`.

## Pièges (détail dans STATUS)
- `next start` ne sert pas un fichier ajouté à `public/` après son démarrage ; et un second `pnpm start` échoue en silence si le port est pris : arrêter `next-server` par son numéro (`pgrep -af next`) avant de relancer.
- Après un script qui modifie plusieurs fichiers : `git status`, et vérifier que chaque repère de remplacement est unique.
- Vue aérienne : le point « maison » est sous l'œil, pas là où il regarde ; `uAim` ramène la plage au centre.
- Next garde la page quittée cachée dans le document : la descente porte `data-live`, retiré quand elle est cachée. La haute page de défilement n'existe que pendant la descente.
- Captures en rendu logiciel : attendre que `data-p` sur `.descent` ait atteint la position (`screensFor` : 0 puis 0,6 + 2 × (étape − 1) + 1,65 écrans). Une vraie mesure de fluidité demande son ordinateur ou son téléphone.
- Tests : `pnpm exec playwright test -c pw.local.config.ts e2e/descent.spec.ts --trace off`. Ne relancer que ce qui a changé. Le test « has no orange or beige button » de `/fr/contact` est instable depuis avant ce travail.
- Les règles de style du site ne s'appliquent pas à `/descente` (Figtree, #002b38, #f0f0ec, #ffe787 pour le seul bouton du menu).
- Je n'ai pas pu lire l'adresse de l'aperçu Vercel depuis la session : elle est dans son tableau de bord.

## Ses règles de travail (à respecter sans les lui redemander)
- Répondre en français, court, avec des images du résultat ; chercher la cause en profondeur plutôt qu'ajouter en largeur.
- Sous-agents : exécution à Sonnet, animations et dessin à Opus, la session principale supervise et regarde elle-même les images ; quatre à la fois au plus ; un seul contrôle indépendant par travail, après avoir tout prouvé soi-même.
- Écrire dans `_ref/STATUS.md` chaque problème, sa cause et sa solution avant de finir.

## Questions restées sans réponse
- D'où viennent les photos envoyées ?
- La descente remplace-t-elle la page d'accueil ?
- Garde-t-on onze écrans ?

---

# Passation — site Les Eaux Bleues : carte, nom, logo (30/12/2026, soir)

Branche : `claude/busy-fermat-w2yfpj` (dernier état poussé). **Ne pas pousser sur `main` sans l'accord explicite du propriétaire. Pas de PR sans demande.**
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
