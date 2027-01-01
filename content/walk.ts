import type { LocalizedText } from "./units";

export interface WalkPhoto {
  src: string;
  // Part of the photograph kept when the screen crops it, in shares of its width and height.
  focus: [number, number];
  // How dark the photograph gets under its words: the least that keeps 4.5:1 (e2e/walk.spec.ts).
  shade: number;
  alt: LocalizedText;
}

export interface WalkStep extends WalkPhoto {
  place: LocalizedText;
  // Finishes the sentence of the first screen ("…ce qui vous permet de :"): starts with a verb in the infinitive.
  sentence: LocalizedText;
}

// Behind the opening text: the view from the balcony, where the sea shows first.
export const walkOpening: WalkPhoto = {
  src: "/images/residence/vue-balcon.jpg",
  focus: [0.45, 0.5],
  shade: 0.54,
  alt: {
    fr: "Depuis le balcon : le jardin, les cocotiers et la mer au bout de l'allée",
    en: "From the balcony: the garden, the coconut palms and the sea at the end of the path",
  },
};

// Then the path that leads to the sea. The owner adds the next photographs one by one.
export const walk: WalkStep[] = [
  {
    src: "/images/residence/allee-plage.jpg",
    focus: [0.5, 0.5],
    shade: 0.42,
    place: { fr: "L'allée", en: "The path" },
    sentence: { fr: "Vous baigner à toute heure", en: "Swim at any hour" },
    alt: {
      fr: "L'allée fleurie qui mène du portail à la plage, entre les palmiers",
      en: "The flowered path that leads from the gate to the beach, between the palm trees",
    },
  },
];
