# Placer le texte « Résidence Les Eaux Bleues »

Date : 2026-12-30. Statut : construit sur la branche `claude/busy-fermat-w2yfpj` le 2026-12-30, sauf la section 9 (photo manquante).
Écarts : les photos des gîtes gardent leur nom seul (demande antérieure), donc T1/T2 passe dans « Chez Marie-Claude » ; la section 5 s'intitule « Au bord du lagon » pour ne pas répéter le manifeste ; la phrase du coucher de soleil ouvre la section 10.
Photos : `public/images/aube/` (`paysage`, `portrait`, `chaussures`, `cocotier`), `public/images/gallery/2026-12-29-*`.
Mise à jour le même jour avec les huit photos reçues (`photos-2026-12-29/`, section 7) : elles créent la section 4 bis et l'ouverture de la section 6.
Captures du site construit : `maquettes/page-ordinateur.jpg`, `maquettes/page-telephone.jpg`.
Les règles de `direction.md` section 0 restent valables. Les exceptions sont en section 6.

## 1. L'idée

- **Cause :** la maison est sur la plage, au bout d'une allée.
- **Effet :** la distance disparaît. On se baigne à toute heure, on mange au bord du lagon, on rentre voir le coucher du soleil.
- **Finalité :** une journée dont on se souvient.

Le texte raconte déjà cette journée, du bain au lever du soleil aux grenouilles la nuit, mais dans le désordre. Et il mesure tout en temps : à toute heure, 5 min, 20 min, 40 min, 50 min.

**La page d'accueil suit donc une journée, et chaque lieu se place selon son temps depuis la porte.**
Cette phrase est une consigne interne : ne jamais l'afficher. Pas d'horloge ni d'heures inventées à l'écran.

## 2. La page, dans l'ordre

| # | Moment | Texte affiché | Photo | Fond |
|---|---|---|---|---|
| 1 | Arrivée | Libellé : « Sainte-Anne, Guadeloupe ». Titre : « Directement sur la plus belle plage de l'île ». Réserver | `hero/plage.jpg` seule | Photo sans voile |
| 2 | La promesse | « Votre appartement se situe sur la plage de Sainte-Anne, ce qui vous permet de vous baigner à toute heure. » | Coquillage et étoile, inchangés | Blanc |
| 3 | Réveil | Aucun | `chambre-balcon.webp`, inchangée | Photo |
| 4 | Où l'on dort | « Trois gîtes, une plage », puis sous chaque nom : « T2 vue mer », « T2 vue mer », « T1 sur jardin » | Inchangées | Blanc |
| 4 bis | Premier bain | « Nager au lever du soleil en toute tranquillité » | `aube-paysage`, `aube-portrait` sur téléphone | Photo sans voile |
| 5 | La plage | « Vous baigner à toute heure », deux photos, une légende chacune (section 3) | `10-31-9` et `10-31-8` | Blanc |
| 6 | Explorer | « Depuis votre porte », six lignes (section 4) | `aube-chaussures-basse-terre` en ouverture | Blanc |
| 7 | Rentrer | « Chez Marie-Claude », services. Ajouter : « Idéal en couple, en famille, entre amis ou en privatisation (jusqu'à 10 personnes) » | Fleur, puis portrait | Blanc |
| 8 | Ils l'ont vécu | Avis, inchangés | Aucune | Blanc |
| 9 | Soir | « Après une journée de farniente ou d'exploration de l'île, rentrez admirer les couchers de soleil sur les crêtes de la Basse-Terre, Marie-Galante et l'archipel des Saintes » | **Coucher de soleil, à fournir** | Photo |
| 10 | Nuit | « Puis laissez-vous bercer par le chant des grenouilles une fois la nuit tombée. » | Aucune, volontairement : la nuit s'écoute | `#0B3A3D` |
| - | Pied de page | Inchangé | Logo 3D | `#0B3A3D`, sans filet : la nuit continue |

La section 9 n'existe pas tant que la photo manque. La phrase entière passe alors en section 10. Ne pas la remplacer par une photo de jour.
La bande de trois photos avant le pied de page disparaît : l'allée y est déjà mieux employée en 5.

## 3. Section 5, la preuve

Toutes les annonces disent « directement sur la plage ». Les photos, elles, le prouvent :
- **`10-31-9`, depuis l'allée vers la mer.** Légende : « Sable blanc fin, eau turquoise protégée par la barrière de corail, cocotiers penchés, petites criques. »
- **`10-31-8`, depuis le sable vers la maison.** La maison blanche est visible au bout de l'allée. Légende : « Langoustes, accras, colombo, bokits, sorbet coco, au bord du lagon. » L'enseigne « Langoustes » est dans l'image.

Bord à bord, format 4:5, sans voile. Points de cadrage : `60% 50%` et `62% 50%`. **La maison doit rester dans le cadre à toutes les largeurs.**

## 4. Section 6, l'échelle des minutes

La section s'ouvre sur `aube-chaussures-basse-terre`, bord à bord, sans texte posé dessus. Les chaussures laissées au bord de l'eau et la Basse-Terre à l'horizon : la première et la dernière ligne de l'échelle dans une seule image. Format 2:1 cadré en bas ; 4:5 sur téléphone, point `42% 100%`. Les chaussures et les crêtes restent toujours visibles.

Une minute = 1 % de retrait à gauche. La distance se voit avant de se lire. Sur téléphone, aucun retrait.

| Temps | Lieu | Texte |
|---|---|---|
| 0 min | La plage | Baignade, base nautique et restaurants sur la plage. |
| 5 min à pied | Le bourg | Stands de fruits et légumes tropicaux, boulangerie, marché, supermarchés, artisanat. |
| 20 min | L'îlet du Gosier | Embarquez en bateau ou en kayak. |
| 40 min | Pointe des Châteaux | Rejoignez la marina de Saint-François et laissez-vous subjuguer. |
| 40 min | Pointe de la Grande Vigie | Admirez les falaises, redécouvrez la Guadeloupe d'antan et les moulins à canne. |
| 50 min | Basse-Terre | Les tortues de Malendure, un pique-nique à la cascade aux Écrevisses, le volcan de la Soufrière, les bains chauds vers Saint-Claude. |

Les lignes de 20 à 50 min portent « en voiture ». Les temps deviennent l'ossature de l'écran, ils doivent donc être exacts :

| Trajet | Texte fourni | Trouvé en ligne | À faire |
|---|---|---|---|
| Saint-François | 40 min | moins de 15 min | Confirmer que 40 min vise la Pointe des Châteaux (11 km plus loin) |
| Grande Vigie | 40 min | 32 à 54 min selon la source | Vérifier |
| Malendure | 50 min | environ 1 h 03 | Probablement à corriger |
| Soufrière, Saint-Claude | 50 min | rien trouvé | Vérifier, séparer la ligne si le temps diffère |

## 5. Ce qui ne va pas sur l'accueil

| Texte | Destination | Raison |
|---|---|---|
| « Un havre de paix où le rythme des vagues… » | Ouverture de Situation | Redit le coucher de soleil |
| « Idéale pour les familles et les enfants… » | Situation | Redit la baignade |
| Climatisation, wifi, TV, terrasse privative | Pages des gîtes (déjà présents) | Utile au moment de choisir |
| Parking privé | Section 7 (déjà présent) | - |
| Résidence « Les Eaux Bleues », adresse | Situation et Contact | « Les Pieds dans l'eau » reste le nom affiché |

« Pas besoin de voiture » sort du manifeste : faux pour les excursions.
« Gîtes » sort du titre principal : le garder dans la balise title et la description, pour la recherche.

## 6. Exceptions aux décisions précédentes, à valider

1. **Première image sans voile.** Le voile noir à 53 % éteint le turquoise que le texte vend. L'encre `#062A2C` sur la zone d'eau donne au pire 5,25:1 (ordinateur) et 5,59:1 (téléphone), mesuré sur la photo. Conséquences : une seule photo au lieu du carrousel, et en-tête blanc dès l'arrivée, car ni blanc ni encre ne tient 4,5:1 sur ce ciel. Écarté après essai : voile limité au ciel, la coupure se voit.
2. **Menu « La plage »** : mène à la section 5 au lieu d'un site externe, qui fait partir le visiteur sur l'argument principal.
3. **Jardin** : le nouveau texte dit « T1 sur jardin », ce qui confirme « Vue jardin » pour Carambole. Toujours pas de section Jardin.

## 7. Photos reçues le 2026-12-30

Prises en quatre minutes le 2026-12-29. **C'est l'aube, pas le coucher du soleil.** Preuve : la Basse-Terre est à l'ouest de Sainte-Anne, là où le soleil se couche ; sur les vues vers la Basse-Terre, il n'y a pas de soleil, il est du côté opposé. Ne jamais les légender « coucher de soleil ».

| Fichier | Place |
|---|---|
| `aube-paysage` | 4 bis, ordinateur. Titre à l'encre dans le ciel, moitié droite : 4,66:1 au pire |
| `aube-portrait` | 4 bis, téléphone, 75 % de la hauteur d’écran. Titre **sous** la photo : posé dessus, il se perd dans les palmes (essayé) |
| `aube-chaussures-basse-terre` | Ouverture de la section 6 |
| `aube-cocotier-basse-terre` | Page Situation, en tête. Solution de repli pour la première image si les droits de `plage.jpg` manquent |
| `aube-cinq-cocotiers`, `aube-palme-basse-terre`, `aube-cocoteraie` | Galerie |
| `aube-restaurants` | Pas sur l'accueil : restaurants fermés, l'inverse de ce que dit le texte |

Ces fichiers (1600 × 1200 et 1200 × 1600) sont les originaux, confirmé par le client : ne pas en redemander. Garder le plein écran. Net sur téléphone (390 px à densité 3 = 1170 px) et sur ordinateur jusqu'à 1600 px de large à densité 1 ; un peu plus doux au-delà et sur écran Retina. Partir de ces fichiers, `quality` 85 au moins, sans accentuation ni agrandissement artificiel.

## 7 bis. Photos à fournir

| Priorité | Sujet | Cadre | Place |
|---|---|---|---|
| 1 | Coucher de soleil depuis la plage, crêtes de la Basse-Terre visibles | Paysage, horizon au tiers bas, ciel dégagé pour le titre | 9 |
| 1 | Vue mer depuis Sapotille : la photo actuelle montre une palissade alors que le texte promet la mer | Paysage, terrasse au premier plan | 4 |
| 2 | Marie-Claude | Portrait, lumière du jour, sur place | 7 |
| 3 | Gosier, Châteaux, Grande Vigie, Basse-Terre : une photo chacun | Paysage | Page Situation |

Fichiers originaux, 2560 px de large au moins : ceux de la galerie sont compressés sous 100 Ko. Confirmer les droits de `hero/plage.jpg`, ainsi que l'accord des personnes et enseignes reconnaissables. Pas d'image de banque pour un lieu présenté comme le nôtre.

## 8. Pour l'ingénieur front

- **Ordre :** hero, manifeste, section 5, section 6, aube, nuit, puis gîtes et Marie-Claude. Livrer la section 9 avec sa photo.
- **Composants :** `BeachProof` et `DistanceScale`, rendus serveur, sans script. Données dans `content/distances.ts` (`minutes`, `mode`, textes fr et en). Le retrait se calcule depuis `minutes`, jamais saisi à la main.
- **Balises :** `<ol>` pour l'échelle, `<figure>` et `<figcaption>` pour la plage. Un seul `h1`.
- **Mouvement :** réutiliser `revealWords` pour le manifeste et la nuit. Rien de neuf, aucune parallaxe ajoutée. Pas de son automatique.
- **Images :** sur téléphone, le recadrage vertical agrandit `plage.jpg` ; `sizes="100vw"` charge un fichier trop petit et flou. Mettre environ `180vw`.
- **Anglais :** traduire en même temps. Garder bokits, accras et colombo tels quels.
- **Tests à adapter :** `hero`, `header`, `manifesto`, `units`, `page-layout` (bande de photos). **À ajouter :** contraste du titre sur l'eau à 390, 768, 1440 et 1920 px ; maison visible dans `10-31-8` ; retrait égal aux minutes.
