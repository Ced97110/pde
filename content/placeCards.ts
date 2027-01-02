// What is shown when a place of the map is chosen: its photographs, edge to edge, and a short summary for a visitor.
// Where each photograph comes from, and which ones are temporary: _ref/carte/photos.md.
export interface PlacePhoto {
  src: string;
  alt: { fr: string; en: string };
  // Who to name on a photograph from Wikimedia Commons, and its page there. The aerial crops are credited under the map.
  credit?: { by: string; source: string };
  // What must stay in frame when the screen crops the photograph, as a CSS object-position.
  focus?: string;
}

interface PlaceCard {
  summary: { fr: string; en: string };
  photos: PlacePhoto[];
  // The page of the place on the site of the Guadeloupe Islands tourist board; French address only where one was found.
  page?: { fr?: string; en: string };
}

export const placeCards: Record<string, PlaceCard> = {
  plage: {
    summary: {
      fr: "La plage du bourg borde un lagon abrité par la barrière de corail : eau calme et peu profonde, sable clair, cocotiers. Base nautique et restaurants les pieds dans le sable.",
      en: "The town beach lines a lagoon sheltered by the coral reef: calm, shallow water, pale sand, coconut palms. Water sports and restaurants right on the sand.",
    },
    photos: [
      { src: "/images/hero/plage.jpg", alt: { fr: "Le lagon turquoise et les cocotiers de la plage de Sainte-Anne", en: "The turquoise lagoon and coconut palms of Sainte-Anne beach" } },
      { src: "/images/gallery/2026-10-31-9.jpg", alt: { fr: "Un restaurant sous les cocotiers, sur le sable de la plage", en: "A restaurant under the coconut palms, on the sand of the beach" } },
      { src: "/images/gallery/2026-12-29-1.jpg", alt: { fr: "Le soleil se lève derrière les cocotiers de la plage", en: "The sun rising behind the coconut palms of the beach" } },
      { src: "/images/sainte-anne/marche-plage.jpg", focus: "68% 50%", alt: { fr: "Les étals du marché de la plage : épices, punchs et tissus madras sous les parasols", en: "The stalls of the beach market: spices, punches and madras cloth under the parasols" } },
    ],
    page: { en: "https://www.lesilesdeguadeloupe.com/en/explore/the-beaches-of-guadeloupe/the-bourg-beach-sainte-anne/" },
  },
  bourg: {
    summary: {
      fr: "Le cœur de Sainte-Anne : étals d’épices, de fruits et de légumes tropicaux, boulangerie, supermarchés et artisanat local, à quelques pas de la plage.",
      en: "The heart of Sainte-Anne: stalls of spices, tropical fruit and vegetables, a bakery, supermarkets and local crafts, a few steps from the beach.",
    },
    photos: [
      {
        src: "/map/photos/bourg-place.jpg",
        alt: { fr: "La place de Sainte-Anne, ses palmiers et le clocher de l’église", en: "The square of Sainte-Anne, its palm trees and the church tower" },
        focus: "88% 70%",
      },
      {
        src: "/map/photos/bourg-boulevard.jpg",
        alt: { fr: "Le boulevard de Sainte-Anne, ses cocotiers et le lagon turquoise au pied des rochers", en: "The boulevard of Sainte-Anne, its coconut palms and the turquoise lagoon at the foot of the rocks" },
        focus: "8% 50%",
      },
    ],
    page: { en: "https://www.lesilesdeguadeloupe.com/en/islands/grande-terre-island/city-of-sainte-anne/" },
  },
  gosier: {
    summary: {
      fr: "Un îlot de sable et d’arbres posé sur le lagon, face au Gosier, avec son phare rouge et blanc. On le rejoint en quelques minutes en bateau ou en kayak.",
      en: "An islet of sand and trees set on the lagoon, facing Le Gosier, with its red and white lighthouse. A few minutes away by boat or kayak.",
    },
    photos: [
      { src: "/map/photos/gosier-phare.jpg", alt: { fr: "L’îlet du Gosier, son phare rouge et des voiliers au mouillage", en: "The Gosier islet, its red lighthouse and sailing boats at anchor" }, focus: "8% 60%" },
      {
        src: "/map/photos/gosier.jpg",
        alt: { fr: "L’îlet du Gosier et son phare sur le lagon, vus depuis la côte", en: "The Gosier islet and its lighthouse on the lagoon, seen from the shore" },
        credit: { by: "Wikimedia Commons", source: "https://commons.wikimedia.org/wiki/File:%C3%8Elet_du_Gosier_2.JPG" },
      },
    ],
  },
  aeroport: {
    summary: {
      fr: "L’aéroport de la Guadeloupe (code PTP), encore souvent appelé Pôle Caraïbes. Depuis la résidence : la route de Durivage, le boulevard de la Criée jusqu’au Gosier, la rocade de Pointe-à-Pitre, puis la N1 et la route de l’Alliance jusqu’à l’aérogare.",
      en: "Guadeloupe’s airport (code PTP), still often called Pôle Caraïbes. From the residence: Route de Durivage, Boulevard de la Criée as far as Le Gosier, the Pointe-à-Pitre ring road, then the N1 and Route de l’Alliance to the terminal.",
    },
    photos: [
      { src: "/map/photos/aeroport-aerogare.jpg", alt: { fr: "L’aérogare de l’aéroport derrière son parking bordé de palmiers", en: "The airport terminal behind its car park lined with palm trees" } },
      { src: "/map/photos/aeroport-vue-aerienne.jpg", focus: "61% 40%", alt: { fr: "L’aérogare et la piste de l’aéroport vues du ciel", en: "The terminal and the runway of the airport seen from the sky" } },
    ],
  },
  pointe_chateaux: {
    summary: {
      fr: "L’extrémité est de la Grande-Terre : des rochers battus par l’Atlantique, une croix au sommet du morne et, par temps clair, La Désirade en face. On y passe par la marina de Saint-François.",
      en: "The eastern tip of Grande-Terre: rocks pounded by the Atlantic, a cross on top of the hill and, on a clear day, La Désirade across the water. The road goes through the Saint-François marina.",
    },
    photos: [
      { src: "/map/photos/pointe_chateaux-croix.jpg", alt: { fr: "Les rochers de la Pointe des Châteaux, l’océan et la croix au sommet du morne", en: "The rocks of Pointe des Châteaux, the ocean and the cross on top of the hill" }, focus: "82% 60%" },
      {
        src: "/map/photos/pointe_chateaux.jpg",
        alt: { fr: "Les rochers de la Pointe des Châteaux et le morne de la croix", en: "The rocks of Pointe des Châteaux and the hill of the cross" },
        credit: { by: "KoS, CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Pointe_des_chateaux_Guadeloupe.JPG" },
      },
    ],
    page: { en: "https://www.lesilesdeguadeloupe.com/en/explore/natural-wonders/pointe-des-chateaux/" },
  },
  grande_vigie: {
    summary: {
      fr: "Le point le plus au nord de la Grande-Terre : de hautes falaises calcaires au-dessus de l’océan. Sur la route, les moulins à canne rappellent la Guadeloupe d’antan.",
      en: "The northernmost point of Grande-Terre: high limestone cliffs above the ocean. On the way, the old cane mills recall the Guadeloupe of the past.",
    },
    photos: [
      { src: "/map/photos/grande_vigie-falaises.jpg", alt: { fr: "Les hautes falaises de la Grande Vigie, à perte de vue au-dessus de l’océan", en: "The high cliffs of Grande Vigie, as far as the eye can see above the ocean" }, focus: "72% 50%" },
      {
        src: "/map/photos/grande_vigie.jpg",
        alt: { fr: "Les falaises de la Pointe de la Grande Vigie au-dessus de l’océan", en: "The cliffs of Pointe de la Grande Vigie above the ocean" },
        credit: { by: "Wikimedia Commons, CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Pointe_de_la_Grande_Vigie_(Anse-Bertrand).jpg" },
      },
    ],
    page: { en: "https://www.lesilesdeguadeloupe.com/en/explore/natural-wonders/la-pointe-de-la-grande-vigie/" },
  },
  malendure: {
    summary: {
      fr: "Une plage de sable noir face aux îlets Pigeon, sur la côte sous le vent. Des tortues vertes viennent se nourrir dans les herbiers : un masque et un tuba suffisent souvent pour les voir.",
      en: "A black sand beach facing the Pigeon islets, on the leeward coast. Green turtles come to feed on the seagrass: a mask and snorkel are often enough to see them.",
    },
    photos: [
      { src: "/map/photos/malendure-plage.jpg", alt: { fr: "La plage de Malendure, ses cocotiers et des kayaks, vus depuis la mer", en: "Malendure beach, its coconut palms and kayaks, seen from the sea" }, focus: "74% 50%" },
      {
        src: "/map/photos/malendure.jpg",
        alt: { fr: "Le sable noir de Malendure et l’îlet Pigeon au large", en: "The black sand of Malendure and the Pigeon islet offshore" },
        credit: { by: "Grook Da Oger, CC BY-SA 2.5", source: "https://commons.wikimedia.org/wiki/File:Malendure_et_ilets_pigeon_-_Guadeloupe_-_2006.JPG" },
      },
    ],
  },
  ecrevisses: {
    summary: {
      fr: "Une cascade dans la forêt tropicale du Parc national, à quelques pas de la route de la Traversée. On y arrive par un chemin court et facile.",
      en: "A waterfall in the rainforest of the National Park, a few steps from the Route de la Traversée. A short, easy path leads to it.",
    },
    photos: [
      { src: "/map/photos/ecrevisses-cascade.jpg", alt: { fr: "La cascade aux Écrevisses tombe dans son bassin vert, au milieu des fougères", en: "The Cascade aux Écrevisses falling into its green pool, among the ferns" }, focus: "48% 60%" },
    ],
    page: { en: "https://www.lesilesdeguadeloupe.com/en/explore/natural-wonders/waterfalls-of-guadeloupe/ecrevisses-waterfall/" },
  },
  soufriere: {
    summary: {
      fr: "Le volcan actif de la Guadeloupe et son point culminant, à 1 467 m. On y monte à pied depuis les Bains Jaunes, souvent dans les nuages ; le sommet fume encore.",
      en: "Guadeloupe’s active volcano and its highest point, at 1,467 m. The climb starts on foot from Les Bains Jaunes, often in the clouds; the summit still steams.",
    },
    photos: [
      { src: "/map/photos/soufriere-dome.jpg", alt: { fr: "Le sommet fumant de la Soufrière et une cascade dans la forêt", en: "The steaming summit of La Soufrière and a waterfall in the forest" }, focus: "48% 40%" },
      { src: "/map/photos/soufriere-cratere.jpg", alt: { fr: "Les fumerolles s’élèvent d’un gouffre au sommet de la Soufrière, entre les sentiers balisés", en: "Steam rises from a chasm at the summit of La Soufrière, between the marked paths" }, focus: "40% 50%" },
      {
        src: "/map/photos/soufriere.jpg",
        alt: { fr: "Le dôme de la Soufrière vu du ciel", en: "The dome of La Soufrière seen from the air" },
      },
    ],
    page: { fr: "https://www.lesilesdeguadeloupe.com/decouvrir/espaces-naturels/le-volcan-la-soufriere/", en: "https://www.lesilesdeguadeloupe.com/en/explore/natural-wonders/la-soufriere-volcano/" },
  },
  bains_jaunes: {
    summary: {
      fr: "Un bassin d’eau chaude soufrée en pleine forêt, au-dessus de Saint-Claude. C’est aussi le départ du sentier qui monte à la Soufrière.",
      en: "A pool of warm sulphur water deep in the forest, above Saint-Claude. It is also where the path up to La Soufrière starts.",
    },
    photos: [
      { src: "/map/photos/bains_jaunes-bassin.jpg", alt: { fr: "Le bassin de pierre des Bains Jaunes, entouré de forêt", en: "The stone pool of Les Bains Jaunes, surrounded by forest" }, focus: "45% 70%" },
      {
        src: "/map/photos/bains_jaunes.jpg",
        alt: { fr: "Des baigneurs dans le bassin des Bains Jaunes, sous les arbres", en: "Bathers in the pool of Les Bains Jaunes, under the trees" },
        credit: { by: "Wikimedia Commons", source: "https://commons.wikimedia.org/wiki/File:Bains_jaunes_-_Basse_Terre_-_Guadeloupe_-_Aout_2006.JPG" },
      },
    ],
    page: { en: "https://www.lesilesdeguadeloupe.com/en/explore/natural-wonders/la-soufriere-volcano/les-bains-jaunes-in-guadeloupe-access-parking-and-hot-springs/" },
  },
};
