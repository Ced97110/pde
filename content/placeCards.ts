// The card shown when a place of the map is chosen: one photograph and a short summary for a visitor.
// The photographs are the owner's: _ref/carte/photos.md.
interface PlaceCard {
  summary: { fr: string; en: string };
  alt: { fr: string; en: string };
  // The page of the place on the site of the Guadeloupe Islands tourist board; French address only where one was found.
  page?: { fr?: string; en: string };
}

export const placeCards: Record<string, PlaceCard> = {
  plage: {
    summary: {
      fr: "La plage du bourg borde un lagon abrité par la barrière de corail : eau calme et peu profonde, sable clair, cocotiers. Base nautique et restaurants les pieds dans le sable.",
      en: "The town beach lines a lagoon sheltered by the coral reef: calm, shallow water, pale sand, coconut palms. Water sports and restaurants right on the sand.",
    },
    alt: { fr: "Un cocotier seul sur la digue de la plage de Sainte-Anne, au bord d’une eau transparente", en: "A lone palm tree on the breakwater of Sainte-Anne beach, beside clear water" },
    page: { en: "https://www.lesilesdeguadeloupe.com/en/explore/the-beaches-of-guadeloupe/the-bourg-beach-sainte-anne/" },
  },
  bourg: {
    summary: {
      fr: "Le cœur de Sainte-Anne : étals d’épices, de fruits et de légumes tropicaux, boulangerie, supermarchés et artisanat local, à quelques pas de la plage.",
      en: "The heart of Sainte-Anne: stalls of spices, tropical fruit and vegetables, a bakery, supermarkets and local crafts, a few steps from the beach.",
    },
    alt: { fr: "La place de Sainte-Anne, ses palmiers et le clocher de l’église", en: "The square of Sainte-Anne, its palm trees and the church tower" },
    page: { en: "https://www.lesilesdeguadeloupe.com/en/islands/grande-terre-island/city-of-sainte-anne/" },
  },
  gosier: {
    summary: {
      fr: "Un îlot de sable et d’arbres posé sur le lagon, face au Gosier, avec son phare rouge et blanc. On le rejoint en quelques minutes en bateau ou en kayak.",
      en: "An islet of sand and trees set on the lagoon, facing Le Gosier, with its red and white lighthouse. A few minutes away by boat or kayak.",
    },
    alt: { fr: "L’îlet du Gosier et son phare rouge, des voiliers au mouillage devant", en: "The Gosier islet and its red lighthouse, with sailing boats moored in front" },
  },
  pointe_chateaux: {
    summary: {
      fr: "L’extrémité est de la Grande-Terre : des rochers battus par l’Atlantique, une croix au sommet du morne et, par temps clair, La Désirade en face. On y passe par la marina de Saint-François.",
      en: "The eastern tip of Grande-Terre: rocks pounded by the Atlantic, a cross on top of the hill and, on a clear day, La Désirade across the water. The road goes through the Saint-François marina.",
    },
    alt: { fr: "Les rochers de la Pointe des Châteaux et le morne de la croix", en: "The rocks of Pointe des Châteaux and the hill of the cross" },
    page: { en: "https://www.lesilesdeguadeloupe.com/en/explore/natural-wonders/pointe-des-chateaux/" },
  },
  grande_vigie: {
    summary: {
      fr: "Le point le plus au nord de la Grande-Terre : de hautes falaises calcaires au-dessus de l’océan. Sur la route, les moulins à canne rappellent la Guadeloupe d’antan.",
      en: "The northernmost point of Grande-Terre: high limestone cliffs above the ocean. On the way, the old cane mills recall the Guadeloupe of the past.",
    },
    alt: { fr: "Les falaises de la Pointe de la Grande Vigie au-dessus de l’océan", en: "The cliffs of Pointe de la Grande Vigie above the ocean" },
    page: { en: "https://www.lesilesdeguadeloupe.com/en/explore/natural-wonders/la-pointe-de-la-grande-vigie/" },
  },
  malendure: {
    summary: {
      fr: "Une plage de sable noir face aux îlets Pigeon, sur la côte sous le vent. Des tortues vertes viennent se nourrir dans les herbiers : un masque et un tuba suffisent souvent pour les voir.",
      en: "A black sand beach facing the Pigeon islets, on the leeward coast. Green turtles come to feed on the seagrass: a mask and snorkel are often enough to see them.",
    },
    alt: { fr: "La plage de Malendure vue de la mer, des kayaks devant les collines", en: "Malendure beach seen from the sea, with kayaks in front of the hills" },
  },
  ecrevisses: {
    summary: {
      fr: "Une cascade dans la forêt tropicale du Parc national, à quelques pas de la route de la Traversée. On y arrive par un chemin court et facile.",
      en: "A waterfall in the rainforest of the National Park, a few steps from the Route de la Traversée. A short, easy path leads to it.",
    },
    alt: { fr: "La cascade aux Écrevisses et son bassin vert, au milieu des fougères", en: "The Cascade aux Écrevisses and its green pool, among the ferns" },
    page: { en: "https://www.lesilesdeguadeloupe.com/en/explore/natural-wonders/waterfalls-of-guadeloupe/ecrevisses-waterfall/" },
  },
  soufriere: {
    summary: {
      fr: "Le volcan actif de la Guadeloupe et son point culminant, à 1 467 m. On y monte à pied depuis les Bains Jaunes, souvent dans les nuages ; le sommet fume encore.",
      en: "Guadeloupe’s active volcano and its highest point, at 1,467 m. The climb starts on foot from Les Bains Jaunes, often in the clouds; the summit still steams.",
    },
    alt: { fr: "La Soufrière et ses fumerolles, les chutes du Carbet sur son flanc", en: "La Soufrière and its steam, with the Carbet falls on its side" },
    page: { fr: "https://www.lesilesdeguadeloupe.com/decouvrir/espaces-naturels/le-volcan-la-soufriere/", en: "https://www.lesilesdeguadeloupe.com/en/explore/natural-wonders/la-soufriere-volcano/" },
  },
  bains_jaunes: {
    summary: {
      fr: "Un bassin d’eau chaude soufrée en pleine forêt, au-dessus de Saint-Claude. C’est aussi le départ du sentier qui monte à la Soufrière.",
      en: "A pool of warm sulphur water deep in the forest, above Saint-Claude. It is also where the path up to La Soufrière starts.",
    },
    alt: { fr: "Le bassin des Bains Jaunes et son muret de pierre, sous les arbres", en: "The pool of Les Bains Jaunes and its low stone wall, under the trees" },
    page: { en: "https://www.lesilesdeguadeloupe.com/en/explore/natural-wonders/la-soufriere-volcano/les-bains-jaunes-in-guadeloupe-access-parking-and-hot-springs/" },
  },
};
