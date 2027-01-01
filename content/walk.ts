import type { LocalizedText } from "./units";

export interface WalkStep {
  src: string;
  width: number;
  height: number;
  // Part of the photograph kept when the screen crops it, in shares of its width and height.
  focus: [number, number];
  // The opening seen in the photograph (gate, door, end of the path), as left, top, right, bottom shares of it.
  // The next photograph comes in through it.
  opening: [number, number, number, number];
  // How dark the photograph gets under its words: the least that keeps 4.5:1 (e2e/walk.spec.ts).
  shade: number;
  place: LocalizedText;
  // Finishes the sentence of the white page ("…ce qui vous permet de :"): starts with a verb in the infinitive.
  sentence: LocalizedText;
  alt: LocalizedText;
}

// From the balcony, where the sea shows first, to the path that leads to it. The owner adds the next
// photographs one by one. To change one: replace src, width and height, then measure its opening again.
export const walk: WalkStep[] = [
  {
    src: "/images/residence/vue-balcon.jpg",
    width: 2000,
    height: 1333,
    focus: [0.45, 0.5],
    opening: [0.35, 0.14, 0.66, 0.6],
    shade: 0.54,
    place: { fr: "Le balcon", en: "The balcony" },
    sentence: { fr: "Voir la mer entre les palmes", en: "See the sea between the palms" },
    alt: {
      fr: "Depuis le balcon : le jardin, les cocotiers et la mer au bout de l'allée",
      en: "From the balcony: the garden, the coconut palms and the sea at the end of the path",
    },
  },
  {
    src: "/images/residence/allee-plage.jpg",
    width: 2000,
    height: 1333,
    focus: [0.5, 0.5],
    opening: [0.41, 0.36, 0.6, 0.64],
    shade: 0.42,
    place: { fr: "L'allée", en: "The path" },
    sentence: { fr: "Vous baigner à toute heure", en: "Swim at any hour" },
    alt: {
      fr: "L'allée fleurie qui mène du portail à la plage, entre les palmiers",
      en: "The flowered path that leads from the gate to the beach, between the palm trees",
    },
  },
];
