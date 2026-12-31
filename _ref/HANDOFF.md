# Passation — page d'ouverture « la descente » (31/12/2026)

Branche : `claude/practical-archimedes-mv9ult`, commit `dd92fb9` et suivants. **Ne pas pousser sur `main` sans l'accord explicite du propriétaire. Pas de PR sans demande.** Chaque envoi lance trois constructions Vercel : grouper les envois.
Lire d'abord : `AGENTS.md`, puis la section « The opening » à la fin de `_ref/STATUS.md` (problèmes rencontrés, causes, solutions), puis les images `_ref/descente/ordinateur.jpg` et `telephone.jpg` (l'état que le propriétaire a jugé).

## Où en est la page
- Adresse : `/fr/descente` et `/en/descente`. La page d'accueil n'est pas touchée, aucun lien n'y mène encore.
- Sujet choisi par le propriétaire : l'eau, du ciel au lagon, en 7 étapes (soleil, nuage, goutte, aube, sous la surface, fond, étoile de mer). Pile : Next.js 16 + three.js.
- Tout se calcule à partir d'une position p (0 à 6). Fichiers :
  - `lib/descent/timeline.ts` : tout le rythme, sans three.js, 7 tests.
  - `lib/descent/shaders.ts`, `lib/descent/scene.ts` : la scène (un décor plein écran par étape, l'objet au centre, les éléments proches, les caches).
  - `lib/descent/sound.ts` : sons fabriqués par le code (**à retirer**, voir retour 2).
  - `content/descent.ts` : textes FR/EN, couleurs des appartements.
  - `components/Descent.tsx`, `components/Arrival.tsx`, bloc `.descent` à la fin de `app/globals.css`, `e2e/descent.spec.ts`.
- La sortie marche : « Voir l'île » → remontée 7 s → carte 3D existante (`lib/map3d`, non modifiée) → pastille d'un appartement → couleur → page de l'appartement → retour navigateur.

## Mise à jour (31/12, plus tard)
Retours 1 à 4 faits (détail : dernière section de `_ref/STATUS.md`). Restent 5 à 9. Nouveau retour, ses mots : « La bulle est ringarde. Cela manque de profondeur dans le message que nous essayons de transmettre. » Le message est à fixer avec lui avant de redessiner la chaîne d'écrans ; ne pas lancer les agents avant.
Il a ensuite donné le message : sa proposition de valeur entière (le texte de `content/dictionaries/fr.ts`, « Directement sur la plus belle plage de l'île », la journée, le coucher de soleil, les grenouilles, puis « Ce qui vous attend » et « Les activités »). Chaîne proposée par la session, pas encore validée par lui : `_ref/descente/chaine-proposee.jpg` — plus aucune sphère ; on descend du ciel vers la plage, puis une journée (matin, midi, repas au bord du lagon, retour par l'allée, soir, nuit) avec ses mots en grand sur ses photos, et la nuit s'ouvre sur la carte au crépuscule (« Les activités »). Défauts connus de cette proposition : les photos « matin » et « soir » viennent de la même prise de vue ; aucune photo de nuit ; les phrases longues prendront trop de lignes sur téléphone à 4,6875 rem.
Il a ensuite envoyé 20 photos « pour intégrer dans notre plan actuel comme matériel » : 19 sont gardées dans `_ref/descente/materiel/` (hors de `public/`, donc pas en ligne) ; la 20e (le panneau « Sainte-Anne ») porte un filigrane Dreamstime d'essai gratuit et n'a pas été gardée. Leur origine et leur licence ne sont pas connues : ne rien mettre dans `public/` avant sa réponse. `chaine-proposee.jpg` a été refaite avec elles (10 écrans ; le vrai coucher de soleil sur la Basse-Terre règle le défaut matin/soir). `14-soufriere` et `02-eglise`/`10-place-bourg` peuvent remplir les fiches de la carte restées sans photo (soufriere, bourg), `18-grande-vigie` celle de la Grande Vigie.

**État au dernier envoi** : la page est refaite en 11 écrans avec ses mots et ses photos, sans bulle (détail : section « third pass » de `_ref/STATUS.md`). La liste « Où en est la page » et les retours ci-dessous décrivent l'ancienne chaîne ; restent valables les retours 6 à 9 (délicatesse, 60 images par seconde, relief, agents) et la question de la licence des photos.

## Les retours du propriétaire (31/12/2026), dans ses mots résumés, à traiter dans cet ordre
1. **Après l'étoile de mer, la chaîne s'arrête et on ne sait pas quoi faire.** Aujourd'hui la suite est une petite pastille « Voir l'île » en haut à droite, qui n'apparaît qu'à la dernière étape : elle ne se voit pas. Mon interprétation : la suite doit s'enchaîner d'elle-même ou être montrée au centre, là où l'œil est déjà (continuer à défiler doit mener à la carte, ou un appel clair près de l'étoile).
2. **Enlever les options de son.** Retirer le choix « avec / sans le son » de l'entrée, la pastille « Son », et `lib/descent/sound.ts` s'il ne sert plus. À confirmer d'un mot avec lui : pas de son du tout, ou son sans réglage (je comprends : pas de son).
3. **La première peinture ne doit pas être vide.** Aujourd'hui le premier écran est un aplat sombre avec quatre pastilles, puis un carton sombre. Dès la première image servie (avant JavaScript), il faut quelque chose à voir : une photo du site ou la première image de la scène, déjà dans le HTML.
4. **Le texte de chaque étape doit être 5 fois plus grand.** Aujourd'hui `.descent-text` fait 1,125 rem (0,9375 rem sur téléphone). Cinq fois plus grand ne tient plus en bas à gauche à côté de l'objet : la mise en page est à repenser (moins de mots, texte en grand titre, place de l'objet), sans que le texte recouvre l'objet. Ne pas réduire le facteur sans le lui demander.
5. **Tirer parti des photos du site dans les animations.** Il demande d'abord une recherche : comment intégrer les images disponibles de façon gracieuse et cohérente dans la chaîne d'écrans. Aujourd'hui seules 4 photos servent (vues aériennes, `aube/paysage.jpg`, sable de `gallery/2026-12-29-2.jpg`, coquillage, étoile) et les étapes 5 à 7 sont presque entièrement calculées. Inventaire : `public/images/aube/` (4), `hero/` (2), `gallery/` (45, dont l'allée, la maison, les terrasses, la plage), `decor/` (2), `public/map/` (vues aériennes jusqu'à 8192 px, relief IGN, photos des lieux — celles-ci ont des crédits Wikimedia, voir `content/placeCards.ts`). Les photos d'intérieur et de la maison ne servent pas du tout : la descente pourrait finir à la résidence.
6. **Le rendu manque de délicatesse, il reste grossier.** Il demande de démarrer un **3D motion engineer** et un **creative technologist / développeur WebGL-WebGPU-Three.js-Blender**.
7. **60 images par seconde et plus, de manière efficiente, de rigueur.** Jamais mesuré : tout a tourné en rendu logiciel (quelques images par seconde). Coûts connus : deux passes plein écran par image (décor + cache), une troisième pour le cœur de la goutte, bruit fbm à 5 octaves évalué plusieurs fois par pixel, carte 3D chargée en plus pendant la remontée.
8. **Le jugement d'un artiste d'environnement 3D / spécialiste de photogrammétrie** pour raffiner les textures et optimiser les maillages des villes et des reliefs. Aujourd'hui la descente n'a aucun maillage de relief : les étapes 1 à 3 sont un plan photographié vu par lancer de rayon. Le relief IGN (RGE ALTI, `public/map/relief*.bin`, `terrain-4096.jpg`) et le modèle de surface avec toits et arbres (couche IGN MNS, voir STATUS « Not done ») existent et ne sont pas utilisés ici.
9. **Ces agents doivent collaborer comme dans un grand studio (Google, Walt Disney). Des tâches d'une profondeur abyssale, pas en largeur.**

## Comment organiser la session suivante (proposition, à valider par lui)
- Peu d'agents, chacun sur une seule question creusée jusqu'au bout, et qui se relisent entre eux sur des images rendues, pas sur du texte. Quatre agents à la fois au plus (la machine ne suit pas au-delà).
- Ordre proposé : (a) la recherche du retour 5, qui décide de la chaîne d'écrans et donc de tout le reste ; (b) l'artiste d'environnement sur le relief et les textures des étapes aériennes ; (c) le creative technologist sur le rendu de l'eau et des transitions ; (d) le motion engineer sur les courbes, le rythme et la mesure des 60 images par seconde. Les retours 1 à 4 sont de l'interface : la session principale peut les faire elle-même, tôt.
- Règles du propriétaire sur les sous-agents, telles qu'il les a données dans d'autres projets (à lui reconfirmer pour celui-ci) : l'exécution courante à Sonnet, les animations et le dessin à Opus, la session principale supervise et regarde elle-même les images ; ne jamais relancer un test déjà passé ; un seul contrôle indépendant par travail, après avoir tout prouvé soi-même.
- Ce qu'il a dit pendant cette session et qui reste vrai : « Il faut utiliser les photos du site » ; « Si tu ajoutes des éléments ils doivent être réalistes ».

## Pièges connus (détail dans STATUS)
- Next garde la page quittée cachée dans le document : toute règle `body:has(...)` reste vraie après une navigation. La descente porte `data-live`, retiré quand elle est cachée.
- La haute page de défilement n'existe que pendant la descente ; sinon la page suivante arrive défilée.
- Captures en rendu logiciel : une capture prend des secondes, donc mesurer les durées dans la page, pas autour des captures. Attendre que `data-p` sur `.descent` ait atteint la position voulue.
- Pour mesurer les 60 images par seconde il faut une vraie carte graphique : la session cloud n'en a pas. Demander au propriétaire d'ouvrir l'aperçu Vercel et de lire un compteur affiché à l'écran, ou attacher son ordinateur.
- Tests : `pnpm exec playwright test -c pw.local.config.ts e2e/descent.spec.ts --trace off`. Le test « has no orange or beige button » de `/fr/contact` est instable depuis avant ce travail.
- Les règles de style du site (pas de dégradé, pas de pastille) ne s'appliquent pas à `/descente`, qui a les siennes (Figtree, #002b38, #f0f0ec, #ffe787 pour le seul bouton du menu).

## Questions restées sans réponse
- La descente remplace-t-elle la page d'accueil ?
- Les textes (écrits par la session) et les trois couleurs d'appartement (choisies par la session) sont à relire par lui.
- Le coquillage et l'étoile de mer sont des images que Canva marque comme générées par IA.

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
