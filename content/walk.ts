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
  sentence: LocalizedText;
  alt: LocalizedText;
}

// From the balcony, where the sea shows first, to the sea itself, in the order of the walk. To change a photograph: replace src, width and height, then
// measure its opening again.
export const walk: WalkStep[] = [
  {
    src: "/images/residence/vue-balcon.jpg",
    width: 2000,
    height: 1333,
    focus: [0.45, 0.5],
    opening: [0.35, 0.14, 0.66, 0.6],
    shade: 0.54,
    place: { fr: "Le balcon", en: "The balcony" },
    sentence: { fr: "Entre les palmes, la mer.", en: "Between the palms, the sea." },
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
    sentence: { fr: "Au bout de l'allée, le sable.", en: "At the end of the path, the sand." },
    alt: {
      fr: "L'allée fleurie qui mène du portail à la plage, entre les palmiers",
      en: "The flowered path that leads from the gate to the beach, between the palm trees",
    },
  },
  {
    src: "/images/gallery/2026-10-31-9.jpg",
    width: 2000,
    height: 1333,
    focus: [0.55, 0.5],
    opening: [0.36, 0.4, 0.76, 0.7],
    shade: 0.5,
    place: { fr: "La plage", en: "The beach" },
    sentence: { fr: "Retirez vos chaussures, vous êtes arrivés.", en: "Take off your shoes, you have arrived." },
    alt: {
      fr: "La plage au sortir de l'allée : le sable clair, les cocotiers, un restaurant et le lagon",
      en: "The beach as you leave the path: pale sand, coconut palms, a restaurant and the lagoon",
    },
  },
  {
    src: "/images/sainte-anne/couchant.jpg",
    width: 2000,
    height: 1324,
    focus: [0.48, 0.5],
    opening: [0, 0, 1, 1],
    shade: 0.3,
    place: { fr: "Le soir", en: "The evening" },
    sentence: {
      fr: "Restez encore un peu. Votre porte est au bout de l'allée.",
      en: "Stay a little longer. Your door is at the end of the path.",
    },
    alt: {
      fr: "Le soleil se couche sur la mer, des bateaux au mouillage et des montagnes à l'horizon",
      en: "The sun sets over the sea, with boats at anchor and mountains on the horizon",
    },
  },
];
