import type { LocalizedText } from "./units";

export interface Distance {
  minutes: number;
  mode: "door" | "walk" | "drive";
  place: LocalizedText;
  text: LocalizedText;
}

// TODO (owner to confirm): the drive times are the owner's. Route planners give about 63 min
// to Malendure and 32 to 54 min to the Grande Vigie. The indent on the page follows `minutes`.
export const distances: Distance[] = [
  {
    minutes: 0,
    mode: "door",
    place: { fr: "La plage", en: "The beach" },
    text: {
      fr: "Baignade, base nautique et restaurants sur la plage.",
      en: "Swimming, water sports and restaurants on the beach.",
    },
  },
  {
    minutes: 5,
    mode: "walk",
    place: { fr: "Le bourg", en: "The town" },
    text: {
      fr: "Stands de fruits et légumes tropicaux, boulangerie, marché, supermarchés, artisanat.",
      en: "Tropical fruit and vegetable stalls, bakery, market, supermarkets, crafts.",
    },
  },
  {
    minutes: 20,
    mode: "drive",
    place: { fr: "L'îlet du Gosier", en: "Îlet du Gosier" },
    text: {
      fr: "Embarquez pour l'îlet en bateau ou en kayak.",
      en: "Set off for the islet by boat or kayak.",
    },
  },
  {
    minutes: 40,
    mode: "drive",
    place: { fr: "La Pointe des Châteaux", en: "Pointe des Châteaux" },
    text: {
      fr: "Rejoignez la marina de Saint-François et laissez-vous subjuguer par la pointe.",
      en: "Stop at the Saint-François marina, then let the headland take your breath away.",
    },
  },
  {
    minutes: 40,
    mode: "drive",
    place: { fr: "La Pointe de la Grande Vigie", en: "Pointe de la Grande Vigie" },
    text: {
      fr: "Admirez les falaises, redécouvrez la Guadeloupe d'antan et les moulins à canne.",
      en: "Admire the cliffs, the Guadeloupe of old and its sugar cane mills.",
    },
  },
  {
    minutes: 50,
    mode: "drive",
    place: { fr: "La Basse-Terre", en: "Basse-Terre" },
    text: {
      fr: "Les tortues de Malendure, un pique-nique à la cascade aux Écrevisses, le volcan de la Soufrière, les bains chauds vers Saint-Claude.",
      en: "The turtles of Malendure, a picnic at the Cascade aux Écrevisses, the Soufrière volcano, the hot baths near Saint-Claude.",
    },
  },
];
