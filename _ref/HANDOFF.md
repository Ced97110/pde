# Passation — site Les Eaux Bleues : rendre le chargement très rapide (rédigée le 02/01/2027)

**Mission de la prochaine session**, mot du propriétaire : « nous devons nous assurer que le site se charge ultra rapidement ». Rien n'a encore été fait pour cela : cette passation donne l'état mesuré, les causes visibles et la méthode.

**Mise à jour du 02/01/2027 : points 1 à 5 ci-dessous traités sur la branche, et en ligne sur `main` (https://pde-rho.vercel.app). Résultats, causes et ce qui reste : dernière section de `_ref/STATUS.md`. Le tableau et la liste ci-dessous décrivent l'état d'AVANT. Règle du propriétaire : gagner en rapidité sans perdre en qualité. Carte en deux temps : « pas maintenant » (propriétaire). Pour changer une image, lui donner un nouveau nom : elles sont gardées un mois chez le visiteur.**

Lire d'abord `AGENTS.md` (ce Next.js n'est pas celui que vous connaissez : lire `node_modules/next/dist/docs/` avant de toucher aux images, aux polices ou au chargement), puis la dernière section de `_ref/STATUS.md`.

## État du dépôt
- `main` = `238e1e7` : tout le site, en ligne ; le propriétaire l'a vu sur son téléphone le 02/01/2027, « tout s'affiche bien ».
- `claude/admiring-dirac-mtvrow` : `main` plus des commits de notes seulement (dont cette passation). **Si votre session part de `main`, récupérez cette branche pour lire les notes à jour.**
- Ne pousser sur `main` que sur le mot du propriétaire, à chaque fois, en un seul envoi (chaque envoi lance trois constructions Vercel). Pas de PR sans demande.

## Mesure de départ (02/01/2027, build de production, Chromium, premier chargement sans défiler)
Outil : `_ref/perf/measure.mjs` (mode d'emploi en tête du fichier). Poids transférés, en ko.

| Page | Téléphone (Pixel 7) | Ordinateur (1440) | Dont |
|---|---|---|---|
| `/fr` accueil | 1 437 | 1 406 | images 1 117 ; JS 220 |
| `/fr/situation` | 2 294 | 2 482 | carte 3D 1 548 à 1 724 ; JS 399 |
| `/fr/galerie` | 1 363 | 832 | images 1 039 sur téléphone, 506 sur ordinateur |
| `/fr/gites/sapotille` | 603 | 679 | images 279 à 351 |
| `/fr/reservation` | 523 | 490 | JS 228 ; images 191 |
| `/fr/tarifs` | 509 | 478 | JS 220 ; images 191 |

Partout : JS 220 ko, polices 69 ko, CSS 14 ko.
D'un lancement à l'autre, la galerie et les fiches varient (galerie téléphone : 1 363 puis 1 125 ko ; fiche : 603 puis 517) : les images chargées à la demande n'arrivent pas toutes avant la fin de la mesure. Les autres pages sont stables à 1 ko près. Comparer plusieurs lancements avant de conclure sur ces deux pages.
**Les temps ne sont pas mesurés** : sur localhost, sans réseau bridé, ils ne valent rien (LCP lu entre 44 et 300 ms). Aucune mesure sur le site en ligne, aucun Lighthouse, aucune donnée de vrais visiteurs.

## Ce que la mesure montre (faits), du plus lourd au plus léger
1. **Situation : la carte charge 1,5 à 1,7 Mo dès l'arrivée**, sans défiler : `/map/terrain.jpg` 652 ko, `coast.webp` 323, `satellite-2048.jpg` 264, `shade-dusk.jpg` 234, `relief-1024.bin.gz` 242, plus three.js (JS 399 ko au lieu de 220). Cause : la carte se charge « deux écrans avant d'entrer dans l'écran » (`components/IslandMap.tsx`), et sur cette page elle est à moins d'un écran du haut depuis le 02/01. Sur l'accueil elle est au pied de la page, donc ce poids n'y est pas au premier chargement.
2. **Accueil : 1,1 Mo d'images au premier écran.** Les photos du récit partent toutes tout de suite et en 1920 px de large même sur téléphone : `allee-plage.jpg` 278 ko, `restaurants.jpg` 203, `vue-balcon.jpg` 196, `nautique.jpg` 92. Le test « has the first photograph ready before the first notch » (`e2e/walk.spec.ts`) veut la première prête ; rien ne dit que les quatre doivent l'être.
3. **Toutes les pages intérieures chargent 191 ko de photos qu'on ne voit pas** : `2026-10-14-52.jpg` (89 ko) et `2026-10-14-43.jpg` (58 ko) reviennent sur Tarifs, Réservation et les fiches. Ce sont des photos d'appartement ; hypothèse non vérifiée : celles du menu plein écran, chargées alors qu'il est fermé.
4. **Galerie sur téléphone : 1 039 ko et 65 requêtes** au premier chargement, le double de l'ordinateur. Non expliqué : vérifier si les vignettes hors écran ou les grandes images de la visionneuse (`components/Gallery.tsx`, `loading="lazy"` dans un bloc `display: none`) partent quand même.
5. **220 ko de JS sur chaque page**, même Tarifs qui n'a rien d'interactif. Non décomposé : gsap, lenis, le logo 3D du pied de page (three.js, chargé près du pied), le sélecteur de dates. Lire la sortie de `next build` et un analyseur de paquets avant de conclure.
6. Polices : 69 ko, deux familles (Inter, Neo Saphion). Non examiné.

## Méthode proposée (de moi, pas décidée par le propriétaire)
- **D'abord mesurer en conditions réelles**, avant de changer quoi que ce soit : téléphone moyen, 4G bridée. Deux voies : Lighthouse avec le Chromium installé (`/opt/pw-browsers/chromium`, `--headless --no-sandbox`) sur le build local ; ou l'API PageSpeed (`www.googleapis.com/pagespeedonline/v5/runPagespeed?url=…&strategy=mobile`, hôte autorisé par le réseau de la session) sur l'adresse en ligne. **Ni l'une ni l'autre n'a été essayée.** L'adresse du site en ligne n'est pas dans le dépôt : la demander au propriétaire.
- **Fixer des seuils avec le propriétaire**, puis les écrire dans un test pour qu'ils ne reculent pas. Proposition de départ : plus grand élément affiché (LCP) sous 2,5 s sur téléphone en 4G ; premier chargement sous 600 ko hors carte ; rien de la carte avant qu'on s'en approche. « Ultra rapidement » est son seul mot : lui demander ce qu'il ressent comme lent, et sur quel appareil.
- **Ordre conseillé**, par gain pour le visiteur : (3) les photos invisibles de toutes les pages, correction petite ; (2) les photos du récit, tailles et moment du chargement ; (1) la carte de Situation ; (4) la galerie ; (5) le JS commun.
- Une correction à la fois, mesurée avant et après avec le même outil, notée dans `_ref/STATUS.md` (problème, cause, solution, test qui le refuse).

## Ce qu'il ne faut pas casser
- Les choix du propriétaire, chacun tenu par un test : le récit à la molette et ses images nettes (`e2e/walk.spec.ts`), le héros et son palmier (`e2e/hero.spec.ts`), les cartes plein écran nettes (`e2e/units.spec.ts` « serves images sharp enough »), la carte 3D et ses photos (`e2e/map.spec.ts`), le style (`e2e/design-system.spec.ts`). Alléger une image ne doit pas la rendre floue : ces tests mesurent la netteté.
- Ne lancer que les tests de ce qui a changé ; un seul contrôle par travail, après relecture.
- Sous-agents : Sonnet par règle ; environ quatre à la fois sur cette machine.

## Pièges utiles pour ce chantier
- `pkill -f next-server` avant chaque `next start`, sinon on mesure l'ancien build.
- Sans carte graphique, Chromium dessine lentement : un temps d'animation ou un LCP lu ici n'est pas celui d'un vrai appareil (voir le test `host` dans `_ref/STATUS.md`, « Ready to merge into main »).
- Une capture pleine page montre des trous là où les images sont chargées à la demande : ce n'est pas une image manquante.
- La mémoire de Claude attachée à ces sessions contient les notes générales du propriétaire, pas celles de ce dépôt : tout s'écrit ici.

## Référencement (SEO) : constat du 02/01/2027, rien de corrigé
Question du propriétaire : « qu'est-ce qui pourrait impacter négativement le SEO du site ? ». Lu sur le build de production et dans le code. Les corrections n'ont pas encore été demandées.
1. Titre et description identiques à ceux de l'accueil sur les pages sans `generateMetadata` propre : seules les fiches et la réservation ont un titre à elles, et la réservation garde la description de l'accueil (`app/[locale]/layout.tsx`).
2. `/robots.txt` et `/sitemap.xml` répondent 404.
3. Ni `canonical` ni `hreflang` : le français et l'anglais ne sont pas reliés ; `/reservation?unit=…` peut compter comme une page distincte.
4. `/` redirige vers `/fr` en 307, temporaire (`proxy.ts`).
5. Aucune balise Open Graph : pas d'image ni de résumé quand on partage un lien.
6. Données structurées (`lodgingStructuredData`, `content/business.ts`) sans adresse web, photo, coordonnées ni prix.
7. Poids des pages : le chantier de vitesse ci-dessus.
8. Textes alternatifs de la galerie génériques (« … photo 12 », `components/Gallery.tsx`).

À demander au propriétaire, les points 2, 3, 5 et 6 en dépendent : **l'adresse définitive du site**. Et aussi : l'ancien site (ancien nom, ancien domaine) était-il référencé, et redirige-t-il ? Les trois projets Vercel sont-ils tous accessibles en public (contenu en triple) ?
Garder les trois avis sans date ni source (décision du propriétaire) : ne pas les déclarer comme avis notés.

## Reste de l'évaluation du design, non traité
- Réservation : chaque appartement répète « Wifi gratuit / Premier petit-déjeuner offert ».
- Formulaire de contact : « Nombre de personnes » en champ simple ; le lien `/contact?gite=` fonctionne mais plus rien n'y mène.
- Texte courant à 14 px, graisse 300 : calé sur le site de référence et fixé par un test, ne pas changer sans le demander.
- Jamais vérifié : Safari et Firefox sur ordinateur.

---

# Passation précédente — évaluation du design, style unifié, parcours de réservation (02/01/2027)

Branche : `claude/admiring-dirac-mtvrow`, dernier état poussé : commit `789c3ac` plus celui de cette passation. Cinq commits au-dessus de `9126bea`. **Fusionné dans `main` le 02/01/2027 sur le mot du propriétaire (avance rapide jusqu'à `238e1e7`) ; le propriétaire a regardé le site en ligne sur son téléphone le jour même : tout s'affiche bien. Les notes écrites après la fusion sont sur la branche, pas encore sur `main` : elles partiront avec le prochain envoi. Ne pas pousser sur `main` sans l'accord explicite du propriétaire. Pas de PR sans demande.**
Lire d'abord `AGENTS.md`, puis la dernière section de `_ref/STATUS.md` (« Design review, one style, booking path », problèmes, causes et solutions de cette session).

## Ce que la session a fait
Le propriétaire a demandé une évaluation de l'interface par un « senior designer », puis a validé les corrections chantier par chantier. Deux causes trouvées : chaque pièce avait été dessinée seule, et le même bouton « Réserver » menait à deux endroits.

1. **Style unifié** (`fac434c`, `6138bd6`)
   - Menu plein écran : polices du site (Neo Saphion pour les noms, Inter pour le reste), bleu nuit et encre dorée du pied de page, bouton « Réserver » carré blanc. Plus de Figtree, plus de bouton arrondi.
   - Un appartement se résume partout pareil : `lib/unitFacts.ts` (`unitFacts` : surface · personnes · vue ; `unitFromPrice` : « Dès … / semaine »). Utilisé par le menu, les cartes de l'accueil et les cartes « autres appartements ».
   - Avis de l'accueil en texte courant comme sur la page Avis (`components/ReviewCard.tsx`, plus de variante `large`) ; section resserrée (plus de `min-h-[70svh]`).
   - Menu et pied de page listent les mêmes six pages : `lib/siteLinks.ts`.
2. **Parcours de réservation** (`a467bdf`)
   - Tous les « Réserver » mènent à `/[locale]/reservation` (avant : le menu et les fiches menaient à `/contact`).
   - Depuis une fiche : `/reservation?unit=<slug>` ; l'appartement est déjà choisi, en tête de liste, et le paramètre survit au choix des dates (`preferred` dans `components/Reservation.tsx`).
   - À côté du calendrier, tant qu'aucune date n'est choisie : `.stay-notes` (rien à payer maintenant, règle de durée, acompte, téléphone).
   - `components/BookCta.tsx` : bouton « Réserver » et téléphone au pied de Tarifs, Photos, Situation, Avis. Une ligne de la page Contact renvoie vers la réservation.
3. **Location à la semaine seulement** (`0cc274f`) — décision du propriétaire le 02/01/2027.
   - Un séjour fait 1 à 12 semaines entières (`WEEK`, `MAX_NIGHTS = 84`, `isWholeWeeks` dans `lib/stay.ts`) ; `parseStay` refuse toute autre durée.
   - Calendrier (`components/StayPicker.tsx`) : l'arrivée choisie, seuls les jours à +7, +14… restent nets (`data-off` sur les autres) ; cliquer un jour effacé recommence le choix de l'arrivée.
   - La majoration de 15 € et le minimum de 3 nuits sont supprimés de `content/pricing.ts`, du calcul et des textes. Tarifs redit « Location à la semaine uniquement ».
   - **Arrivée libre n'importe quel jour** : confirmé par le propriétaire (« Jour libre »). Ne pas restreindre au samedi.
4. **En-tête et contact** (`789c3ac`)
   - `components/HeaderBook.tsx` : « Réserver » dans l'en-tête des pages intérieures, à partir de 768 px ; absent de l'accueil (bouton flottant du héros) et de la réservation ; garde l'appartement depuis une fiche.
   - Formulaire de contact : deux champs `type="date"` (arrivée, départ) à la place du champ libre ; l'action serveur les écrit en une ligne dans `dates`.

## Choix antérieurs renversés, avec l'accord du propriétaire
Chacun était protégé par un test, réécrit dans le même commit. Ne pas les « réparer » en revenant en arrière.
- La police propre au menu (Figtree) et son bouton arrondi → `e2e/design-system.spec.ts` « sets the menu in the two families of the site ».
- Les avis en grandes capitales sur l'accueil → `e2e/reviews.spec.ts`.
- « Réserver » du menu et des fiches vers `/contact` → `e2e/header.spec.ts`, `e2e/hero.spec.ts`, `e2e/navigation.spec.ts`.
- « Réserver » interdit dans la barre d'en-tête → interdit seulement sur l'accueil (`e2e/hero.spec.ts`).
- Séjours à la nuit avec majoration → semaines entières (`lib/__tests__/stay.test.ts`, `e2e/navigation.spec.ts`).

## État des vérifications
- `pnpm exec tsc --noEmit` : propre. `pnpm test` : 106 tests passent.
- e2e sur build de production, Chromium : toutes les suites touchées passent à leur dernier lancement (navigation, reservation, hero, header, design-system, page-layout, footer, reviews, units, map). `beach`, `host`, `walk` lancées ensuite le 02/01 : 55 sur 56 passent. Suite entière lancée d'un seul coup le 02/01 au soir, un fil : 416 sur 417. Le seul échec, `host` « uncovers the photo… », venait d'un délai de 3 s trop juste sans carte graphique ; il attend maintenant 8 s et passe sous charge (cause dans `_ref/STATUS.md`, dernière section).
- `pnpm lint` : 3 erreurs dans `_ref/logo/tour-2/planche.js` (`require`), antérieures à la session, non corrigées.
- Non vérifié : Safari, Firefox, un vrai téléphone, la version anglaise à l'œil (ses textes sont écrits et testés en partie), le site en production.

## Ce qui reste de l'évaluation, non traité
Dans l'ordre d'effet sur le visiteur, selon moi ; rien n'est décidé par le propriétaire.
1. Accueil long : **traité le 02/01/2027** par un choix explicite voulu par le propriétaire : dans le héros, deux cases égales (« Suivre le récit » / « Voir les appartements ») ; pendant le récit, « Passer le récit » en bas à droite. Le récit n'est ni raccourci ni déplacé : ne pas y toucher sans redemander. Détail dans `_ref/STATUS.md`, dernière section.
2. Photos des cartes de l'accueil : **fait le 02/01/2027** pour Carambole (photo recoupée sous le climatiseur, `public/images/cards/carambole.jpg`). Maracudja laissée exprès : la rambarde est celle de la vue mer. Détail dans `_ref/STATUS.md`, dernière section.
3. Carte sur la page « Situation » : **fait le 02/01/2027** (la même carte 3D, entre l'adresse et la photo). Détail dans `_ref/STATUS.md`, dernière section.
4. Galerie : **fait le 02/01/2027** (groupes plage, résidence, puis chaque appartement ; précédent, suivant, flèches du clavier). Ordre dans `content/gallery.ts`. Les deux photos de salle d'eau rangées sous Carambole : confirmé par le propriétaire. Détail dans `_ref/STATUS.md`, dernière section. Reste : glisser du doigt sur téléphone.
5. Texte courant à 14 px, graisse 300 : petit et maigre pour un public qui compte des personnes âgées. **Calé sur le site de référence et fixé par `e2e/design-system.spec.ts` : ne pas changer sans le demander.**
6. Vides : **fait le 02/01/2027** (pied de page à la hauteur de son contenu ; trois avis sur une rangée). Décision du propriétaire : garder ces trois avis tels quels, sans date ni source ; ne pas reposer la question.
7. Liste des lieux sous la carte : **fait le 02/01/2027** (sur demande du propriétaire : à partir de 1280 × 700 px, les dix lieux en colonne à gauche de l'île, alignés ; la bande qui glisse reste en dessous. Sur la photo d'un lieu, à sa demande aussi, la liste revient en bas sur deux rangées : la colonne ne sert que pour la carte). Détail dans `_ref/STATUS.md`, dernière section.
8. Les avis de l'accueil, désormais en 14 px, restent discrets ; le propriétaire a accepté le resserrement, pas demandé plus.
9. Dans la réservation, chaque appartement répète « Wifi gratuit / Premier petit-déjeuner offert » (voulu par le code, bruit selon moi).
10. Formulaire de contact : « Nombre de personnes » reste un champ numérique simple ; le lien `/contact?gite=` fonctionne encore mais plus rien n'y mène.

## Erreurs de mon évaluation, à ne pas reprendre
- « Sur téléphone le récapitulatif est tout en bas » : faux en partie, une barre fixe apparaît en bas dès qu'un appartement est choisi.
- « Les jours indisponibles ne se distinguent pas » : il n'existe aucune donnée de disponibilité ; la page envoie une demande que Marie-Claude confirme. Les jours passés sont déjà grisés.

## Pièges de cette session
- Arrêter `npx next start` laisse vivant son enfant `next-server`, qui sert l'ancien build : page sans styles, erreurs `undefined` côté serveur. `pkill -f next-server` avant de relancer. (Déjà noté le 01/01, retrouvé à mes dépens.)
- Une classe posée sur un `.btn` pour le cacher (`display: none`) perd contre `.btn { display: inline-flex }` défini plus bas dans `globals.css` : écrire `.btn.ma-classe`.
- `e2e/design-system.spec.ts` interdit hors du menu : dégradés, boutons arrondis, autres polices qu'Inter et Neo Saphion, graisses autres que 300 et 500, tailles hors de l'échelle 43 / 36,67 / 30,33 / 23,17 / 14 / 12 px, boutons d'une autre couleur que l'encre ou le blanc. Tout nouveau composant doit s'y tenir.
- Une capture pleine page (`fullPage`) montre des trous là où les images sont chargées à la demande : faire défiler avant de conclure qu'une image manque.
- La mémoire de Claude attachée à ces sessions contient les notes générales du propriétaire, pas celles de ce dépôt : tout ce qui concerne le projet s'écrit ici et dans `_ref/STATUS.md`.

## Passation précédente (30/12/2026 – 01/01/2027), toujours valable

### Où en est la carte
- `components/IslandMap.tsx` : carte 3D (three.js, `lib/map3d/scene.ts`), bande de 9 lieux, survol de la route au clic.
- Au clic (depuis le 01/01/2027) : la plongée, puis les photos du lieu prennent toute la carte, bord à bord (`components/PlacePhotos.tsx`, liste `photos` dans `content/placeCards.ts`) ; le texte reste dans les marges. Ajouter une photo = un fichier dans `public/map/photos/` et une ligne dans `photos`.
- La photo couvre toute la carte sur tous les écrans ; texte et bande des lieux sont posés dessus. « Revenir à la carte » en haut à droite (ou Échap).
- La plongée (vue rapprochée) a été supprimée à la demande du propriétaire.
- Relief fin dans les plongées (01/01/2027) : un carré de relief IGN à 14 m par lieu (`public/map/relief-<id>.bin.gz`, `content/mapRelief.ts`, `_ref/carte/scripts/relief_lieux.py`), rivage et fonds mesurés, hauteurs à l'échelle vraie. Détail, mesures et limites : dernière section de `_ref/STATUS.md`.
- Passe « photoréaliste » (30/12) : relief, lumière, ombres portées et fonds marins viennent de l'IGN RGE ALTI ; vue à 45° sur ordinateur. Détail, limites et ce qui n'est pas fait (bâtiments en volume) : dernière section de `_ref/STATUS.md`.

- Essai « crépuscule » en place (routes dorées, lumières qui roulent, arcs de distance au survol, épingles blanches). La version de jour à routes bleues est le commit 4200547. Le propriétaire a choisi le crépuscule (30/12/2026).


### Nom, textes et logo (30/12, soir)
- La résidence s'appelle **Les Eaux Bleues** (`content/business.ts`). Le texte du propriétaire a été relu ligne par ligne et remis là où il manquait (phrase du propriétaire en tête de chaque fiche de la carte, `.island-lead`).
- « Gîtes » remplacé par « appartements » dans tout le texte lu par le visiteur (FR et EN). Gardés exprès : les mots des clients dans deux avis, les adresses `/gites/...`, l'ancre `#gites`, le champ `gite` du formulaire.
- Logo : le propriétaire a refusé un premier tour (`_ref/logo/`), puis choisi **A** du second (`_ref/logo/tour-2/`, `gen.py` le reconstruit). Il est en place : `public/brand/logo-eaux-bleues.svg` et `-light.svg`, en-tête, pied de page, logo 3D (`lib/logo3d/paths.ts`, `palette.ts`, `shoreShader.ts`). Ce qui fait le niveau attendu par le propriétaire est écrit dans `_ref/STATUS.md` (sceau, lettres fines, histoire avec quelqu'un, astuce de la ligne d'eau, courbes douces, un accent).
- Aperçu Vercel : chaque envoi sur la branche lance trois constructions (projets `pde`, `pde-dyz9`, `pieddsleau`) ; grouper les envois.

### Ce qui restait à faire avant cette session (rien n'y a été touché)
1. Photos : la cascade et le bourg n’ont qu’une photo. Droits des 7 photos envoyées le 01/01/2027 : confirmés par le propriétaire le jour même.
2. Liens Îles de Guadeloupe : 7 adresses jamais ouvertes (trouvées par moteur de recherche), 6 en anglais ; aucune pour gosier et malendure. Le propriétaire doit dire si elles s'ouvrent ; lui demander les adresses françaises.
3. Question posée, sans réponse : sur ordinateur, sortir aussi la fiche de la carte pour que la route ne passe jamais dessous ?
4. Demande d'origine non satisfaite : AFFICHER la page du site des Îles de Guadeloupe dans la carte (seul un lien existe). Impossible à tester depuis une session (voir pièges).
5. Crédits des photographes : affichés sur la photo (fait). Reste à lire sur Commons l'auteur de gosier, grande_vigie et bains_jaunes, puis compléter `credit` dans `content/placeCards.ts`. Avant mise en ligne : personnes reconnaissables sur la photo des Bains Jaunes, vérifier résumés et avis d'accès auprès du propriétaire.
6. Jamais vérifié : rendu et fluidité sur un vrai téléphone (carte et logo 3D).
7. Logo : demander au vendeur de la police Neo Saphion si la licence couvre l'usage en logo ; aucune recherche de logos ressemblants n'a été faite. L'icône d'onglet `app/icon.svg` est un autre dessin, non touché : question posée au propriétaire, sans réponse.
8. Questions posées, sans réponse : garder ou non mes résumés sous la phrase du propriétaire dans les fiches ; « 50 min » pour la Basse-Terre ; distance à vol d'oiseau au toucher sur téléphone ; limiter les lumières des villes aux zones bâties d'OpenStreetMap ; deux des trois projets Vercel sont-ils des doublons ; renommer ou non les adresses `/gites/`.

### Pièges connus (anciens)
- Wikimedia : téléchargements automatiques refusés (429) ; ne pas insister. lesilesdeguadeloupe.com : robots.txt interdit les agents Claude, ne rien y charger.
- La session ne peut pas envoyer l'e-mail du propriétaire à un site ; il lance lui-même la commande avec `!`.
- Artifact d'essai (privé) : https://claude.ai/artifact/1pL4vdimXZmm1raGL9krca — slug `069bb543-423f-4cfd-8823-eaf6e6f14d4b`. Ses sources étaient dans le scratchpad (perdu à la fin de session) : le reconstruire depuis `globals.css` (bloc `.island`), `scene.ts`, `content/` si besoin. Dans un artifact : pas de `target="_blank"`, pas d'iframe d'un autre site.
- Tests : `pnpm exec playwright test -c pw.local.config.ts e2e/map.spec.ts -g "..."` (construit et lance le site tout seul ; sans `-c pw.local.config.ts` le navigateur n'est pas trouvé). Ne lancer que les tests de ce qui a changé. WebGL sans écran : `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`. Arrêter l'ancien serveur avant d'en lancer un nouveau, sinon on teste une vieille version.
- Sous-agents : Sonnet par règle ; Opus seulement pour le dessin (le second tour du logo l'a utilisé). Dire au sous-agent d'écrire dans un seul dossier et de regarder ses rendus.
- Répondre en français, court, avec des images du résultat.
