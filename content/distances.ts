import type { LocalizedText } from "./units";

export interface Distance {
  minutes: number;
  mode: "door" | "walk" | "drive";
  place: LocalizedText;
  text: LocalizedText;
  // The points of content/map.ts this line leads to.
  places: string[];
}

// Drive times given and confirmed by the owner. The map of the home page lists them in this order.
export const distances: Distance[] = [
  {
    places: ["plage"],
    minutes: 0,
    mode: "door",
    place: { fr: "La plage", en: "The beach" },
    text: {
      fr: "Baignade, base nautique et restaurants sur la plage.",
      en: "Swimming, water sports and restaurants on the beach.",
    },
  },
  {
    places: ["bourg"],
    minutes: 5,
    mode: "walk",
    place: { fr: "Le bourg", en: "The town" },
    text: {
      fr: "Stands de fruits et légumes tropicaux, boulangerie, marché, supermarchés, artisanat.",
      en: "Tropical fruit and vegetable stalls, bakery, market, supermarkets, crafts.",
    },
  },
  {
    places: ["gosier"],
    minutes: 20,
    mode: "drive",
    place: { fr: "L'îlet du Gosier", en: "Îlet du Gosier" },
    text: {
      fr: "Embarquez pour l'îlet en bateau ou en kayak.",
      en: "Set off for the islet by boat or kayak.",
    },
  },
  {
    places: ["aeroport"],
    // Not the owner's figure: 27 minutes without traffic on the road model, rounded. To be confirmed.
    minutes: 30,
    mode: "drive",
    place: { fr: "L'aéroport", en: "The airport" },
    text: {
      fr: "Aéroport Guadeloupe Maryse Condé : votre arrivée et votre départ.",
      en: "Guadeloupe Maryse Condé Airport: where you land and take off.",
    },
  },
  {
    places: ["pointe_chateaux"],
    minutes: 40,
    mode: "drive",
    place: { fr: "La Pointe des Châteaux", en: "Pointe des Châteaux" },
    text: {
      fr: "Rejoignez la marina de Saint-François et laissez-vous subjuguer par la pointe.",
      en: "Stop at the Saint-François marina, then let the headland take your breath away.",
    },
  },
  {
    places: ["grande_vigie"],
    minutes: 40,
    mode: "drive",
    place: { fr: "La Pointe de la Grande Vigie", en: "Pointe de la Grande Vigie" },
    text: {
      fr: "Admirez les falaises, redécouvrez la Guadeloupe d'antan et les moulins à canne.",
      en: "Admire the cliffs, the Guadeloupe of old and its sugar cane mills.",
    },
  },
  {
    places: ["malendure", "ecrevisses", "soufriere", "bains_jaunes"],
    minutes: 50,
    mode: "drive",
    place: { fr: "La Basse-Terre", en: "Basse-Terre" },
    text: {
      fr: "Les tortues de Malendure, un pique-nique à la cascade aux Écrevisses, le volcan de la Soufrière, les bains chauds vers Saint-Claude.",
      en: "The turtles of Malendure, a picnic at the Cascade aux Écrevisses, the Soufrière volcano, the hot baths near Saint-Claude.",
    },
  },
];
