# Sainte-Anne, une journée : plan de tournage et prompts Veo

## 1. Le film en une phrase

La caméra finit la plongée de la carte, se pose sur la plage au lever du jour, et traverse une journée à Sainte-Anne d'un seul mouvement, jusqu'à la nuit.

**5 plans d'environ 8 s, soit environ 40 s.** Aucune coupe, aucun fondu, aucun effet ajouté. Chaque plan commence sur la dernière image du précédent.

## 2. Les plans

| Plan | Durée | Image de départ | Image de fin | Images de référence | Mouvement de caméra | Heure | Mots du propriétaire |
|---|---|---|---|---|---|---|---|
| 1 | 8 s | `depart-16x9.png` | `matin.jpg` | `matin.jpg` | La plongée continue, puis s'arrondit et se pose au ras du sable | Crépuscule puis lever du soleil | Nager au lever du soleil |
| 2 | 8 s | fin du plan 1 | `lagon.jpg` | `plage.jpg`, `nautique.jpg` | Travelling bas le long du rivage, puis face au large | Matin puis plein jour | Eau turquoise protégée par la barrière de corail ; la plus belle plage de l'île ; voile, kayak, baignade |
| 3 | 8 s | fin du plan 2 | `allee.jpg` | `restaurants.jpg`, `marche.jpg` | Travelling arrière continu, de la plage jusque dans l'allée | Midi | Langoustes, accras, sorbet coco ; le marché ; « directement sur la plage » |
| 4 | 8 s | fin du plan 3 | `soir.jpg` | `soir.jpg` | Travelling avant : on redescend l'allée vers la mer | Après-midi puis coucher | Le coucher de soleil sur la Basse-Terre |
| 5 | 8 s | fin du plan 4 | aucune | `soir.jpg` | Presque immobile, très lente bascule vers l'eau | Crépuscule puis nuit | Le chant des grenouilles la nuit |

Les mots de la dernière colonne ne sont pas dans l'image. La page les pose.

**Avant de générer :** prenez les images de fin déjà recadrées au format du film (`fin-16x9/`, `fin-9x16/`). Une image de départ ou de fin d'un autre format risque d'être recadrée ou déformée par l'outil.

## 3. Les prompts

### Plan 1 : l'atterrissage

Départ : `depart-16x9.png`. Fin : `matin.jpg`.

```text
Continue the aerial dive from the start frame over Sainte-Anne, Guadeloupe. First second: same axis, same speed, heading north. The camera keeps descending toward the town beach, slows, and curves smoothly right, down to eye height on the sand, matching the end frame: leaning coconut palms, pale shallow water, rock breakwater, low orange sunrise under grey clouds. 24mm lens, one continuous take. During the descent dusk turns into dawn, the sky brightens, golden road lights fade out, the map look becomes real photography. Stay faithful to the supplied images. Any people stay tiny and unrecognizable. Sound: trade wind, small waves. No music, no dialogue, no voice-over.
Avoid: cuts, fades, lens flare, on-screen text, logos, new buildings, new mountains, animals, crowds.
```

**9:16 :** départ `depart-9x16.png` ; composer en vertical, palmiers à gauche, soleil et digue au centre.

**Sans image de fin :** garder `matin.jpg` en référence ; choisir la prise dont l'arrivée lui ressemble le plus.

### Plan 2 : le lagon

Départ : dernière image du plan 1. Fin : `lagon.jpg`.

```text
Continue seamlessly from the start frame on Sainte-Anne beach. The camera glides forward at walking pace, about two metres high, along the waterline, then turns gently toward the open sea and settles on the end frame: one leaning coconut palm, clear turquoise lagoon, white surf line on the distant coral reef, two small sails far away, deep blue sky. 28mm lens, one steady take. The sun climbs, dawn becomes bright morning. In passing, far off: a few swimmers, colourful kayaks on the sand, a small catamaran, as in the reference images. Faithful to the supplied pictures; people distant and unrecognizable. Sound: gentle waves, trade wind. No music, no dialogue, no voice-over.
Avoid: cuts, fades, lens flare, text, sail numbers, logos, close faces, jet skis, added buildings.
```

**9:16 :** garder le tronc penché et la couronne du palmier dans le cadre ; le catamaran passe au centre.

**Sans image de fin :** `lagon.jpg` en référence ; terminer face au large, caméra presque arrêtée.

### Plan 3 : le village sur le sable, puis l'allée

Départ : dernière image du plan 2. Fin : `allee.jpg`.

```text
Continue from the start frame. Keeping its gaze toward the sea, the camera travels backward in one smooth, unhurried move, rising to eye height. It passes under large shady trees, beside wooden beach food huts, then market stalls with madras tablecloths and spices, as in the reference images. It keeps reversing through an open gate into a narrow sandy path between vine-covered walls and palms, ending exactly on the end frame, the sea small and bright at the far end. 24mm lens. Midday light, dappled shade, natural colours. Faithful to the supplied pictures; few people, distant, unrecognizable. Sound: faraway market chatter, leaves in the breeze. No music, no dialogue, no voice-over.
Avoid: cuts, fades, lens flare, readable signs, captions, logos, crowds, new buildings.
```

**9:16 :** l'allée reste au centre, la mer au bout ; étals et carbets n'entrent que sur les bords.

**Sans image de fin :** `allee.jpg` en référence ; dire dans l'outil que le plan s'arrête dans cette allée.

### Plan 4 : le coucher de soleil

Départ : dernière image du plan 3. Fin : `soir.jpg`.

```text
Continue from the start frame in the sandy path. The camera moves forward, slow and steady, at eye height, back through the open gate and onto the beach. Reaching the water, it turns gently to face the sunset and settles on the end frame: golden sea, sun behind long clouds, anchored sailboats, dark wooded shore, faint mountain silhouette of Basse-Terre on the horizon, dark branches at upper right. 28mm lens, one take. The afternoon light warms and lowers into sunset, shadows lengthen naturally. Keep the coastline and mountain shapes exactly as in the end frame. Any people are distant silhouettes. Sound: soft surf, wind dropping. No music, no dialogue, no voice-over.
Avoid: cuts, fades, lens flare, text, logos, oversized sun, added mountains, birds, new boats.
```

**9:16 :** centrer le soleil et son reflet ; la Basse-Terre peut sortir du cadre à gauche, vérifier qu'elle reste visible.

**Sans image de fin :** `soir.jpg` en référence ; refuser toute prise qui invente une montagne ou un bâtiment.

### Plan 5 : la nuit

Départ : dernière image du plan 4. Pas d'image de fin.

```text
Continue from the start frame on Sainte-Anne beach. The camera barely moves, a very slow forward drift at eye height, then a slight tilt down toward the water. Time passes gently: the orange glow fades, the sky turns deep blue, clouds darken, the shore and sailboats become quiet silhouettes, the sea ends calm and midnight blue, with small soft ripples along the dark sand. 28mm lens, one take, natural night exposure with visible detail, never pure black. Keep the same coastline and boats as the start frame. Nobody in view. Sound: tree frogs growing louder, very soft waves. No music, no dialogue, no voice-over.
Avoid: cuts, fade to black, lens flare, text, logos, fireworks, giant moon, bright city lights, new objects.
```

**9:16 :** la bascule vers l'eau laisse le bas de l'image sombre et calme.

Le son de chaque plan reste une ambiance. La page peut le couper ; le film doit se comprendre sans.

## 4. Comment enchaîner

1. Les deux images de départ sont dans `_ref/descente/veo/` : `depart-16x9.png` (1920 × 1080) et `depart-9x16.png` (1080 × 1920). C'est la dernière image exacte de la carte, sans texte ni bouton.
2. Les quatre images de fin sont déjà recadrées : dossiers `fin-16x9/` et `fin-9x16/` (matin, lagon, allee, soir). Les photos de référence restent dans `public/images/descente/`.
3. Dans Flow, ou l'outil Veo dont vous disposez, choisissez la génération à partir d'une image. Ajoutez l'image de fin si l'outil la propose.
4. Plan 1 : déposez `depart-16x9.png` au départ et `matin.jpg` à la fin. Collez le prompt.
5. Générez plusieurs prises. Gardez celle dont la première seconde ne bouge pas par rapport à l'image de départ : même cadre, mêmes couleurs, aucun saut.
6. Vérifiez la suite de la prise : côte reconnaissable, rien d'inventé, pas de visage proche, pas de coupe cachée.
7. Exportez la dernière image de la prise retenue, en pleine résolution. Ne la prenez pas en capture d'écran. C'est le départ du plan 2.
8. Recommencez pour les plans 2 à 5, toujours dans cet ordre. Si vous refaites un plan, les suivants sont à revoir.
9. Mettez les plans bout à bout, sans transition. À chaque raccord, supprimez l'image en double.
10. Rendez deux fichiers, 16:9 et 9:16, en 1080p, sans filigrane visible si votre abonnement le permet.

Pour le 9:16, régénérez chaque plan avec ses propres images verticales. Ne découpez pas le film horizontal.

À la fin du plan 5, la page peut revenir à la carte au crépuscule.

## 5. À vérifier avant de se fier à ce plan

- **Les capacités de Veo changent** selon la version et l'outil : durée d'un plan, image de fin, images de référence et leur nombre, prolongation, résolution, format vertical, filigrane. Lisez-les dans l'outil. Les 8 s et les 40 s de ce document sont des hypothèses de travail.
- **Images de référence et image de fin** ne se combinent peut-être pas. Dans ce cas, gardez l'image de fin.
- **Le plan 1 est le plus risqué.** Il passe d'une carte à une image réelle, et la caméra doit pivoter : la carte regarde vers le nord, `matin.jpg` regarde le large. Prévoyez beaucoup de prises. Si aucune ne tient, retirez l'image de fin et laissez la caméra se poser face à la plage.
- **Le plan 3 demande beaucoup** en un seul mouvement. S'il se déforme, coupez-le en deux générations (plage vers les carbets, puis carbets vers l'allée). Le film s'allonge alors d'un plan.
- **`nuit.jpg` n'est pas une photo de nuit.** Elle montre la vue d'un balcon en plein jour. Elle n'est pas utilisée. La nuit du plan 5 est donc imaginée par Veo à partir du soir. Une vraie photo de nuit prise sur place vaudrait mieux, comme image de fin.
- **`plage.jpg`** montre des baigneurs, dont un enfant assez proche. Elle sert seulement de référence. Ne l'animez pas comme image de fin.
- **`nautique.jpg`** est verticale et la voile porte un numéro et un logo. Référence seulement.
- **`restaurants.jpg`** a des enseignes lisibles, que Veo risque de déformer. Elles doivent rester petites ou floues.
- **`marche.jpg`** a des couleurs très retouchées. Demandez des couleurs naturelles, comme dans le prompt.
- **Le lieu.** Faites relire chaque prise par quelqu'un qui connaît Sainte-Anne. Le trajet entre la plage, le marché et l'allée est un raccourci de cinéma : vérifiez qu'il ne laisse pas croire à une disposition fausse.
- **Les droits.** Vérifiez que vous avez le droit d'utiliser et de transformer chaque photo.
