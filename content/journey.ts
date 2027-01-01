import type { LocalizedText } from "./units";

export interface JourneyStep {
  src: string;
  width: number;
  height: number;
  // Part of the photograph kept when the screen crops it, in shares of its width and height.
  focus: [number, number];
  // Brought closer, so that its subject rises above the sentence.
  zoom?: number;
  // Where the camera walks to, and where the next photograph opens.
  goal: [number, number];
  // 1 for a passage with walls on each side, less for an open view.
  walls: number;
  // Top and bottom of the water, for its ripples.
  water?: [number, number];
  place: LocalizedText;
  sentence: LocalizedText;
  alt: LocalizedText;
}

// Each photograph proves its sentence and brings the visitor closer: the lagoon from afar, at its edge, at the table,
// on the sand, in the town, at the door. All of it is 40 m away, hence the last one: the swim at sunrise.
// Step 0 is the hero: its title is in the dictionaries.
export const journey: JourneyStep[] = [
  {
    src: "/images/hero/cocotier.jpg",
    width: 2000,
    height: 1335,
    focus: [0.27, 1],
    goal: [0.55, 0.5],
    walls: 0.35,
    water: [0.48, 1],
    place: { fr: "Le lagon", en: "The lagoon" },
    sentence: { fr: "", en: "" },
    alt: { fr: "", en: "" },
  },
  {
    src: "/images/sainte-anne/lagon.jpg",
    width: 2000,
    height: 1331,
    focus: [0.61, 1],
    goal: [0.47, 0.55],
    walls: 0.4,
    water: [0.55, 1],
    place: { fr: "La baignade", en: "The swim" },
    sentence: {
      fr: "Une eau calme, protégée par la barrière de corail",
      en: "Calm water, sheltered by the coral reef",
    },
    alt: {
      fr: "Une eau turquoise et peu profonde, des baigneurs, un vieux tronc couché sur le sable",
      en: "Shallow turquoise water, swimmers, and an old trunk lying on the sand",
    },
  },
  {
    src: "/images/sainte-anne/restaurants.jpg",
    width: 2000,
    height: 1125,
    focus: [0.25, 1],
    goal: [0.6, 0.57],
    walls: 0.7,
    place: { fr: "Les restaurants", en: "The restaurants" },
    sentence: {
      fr: "Les restaurants vous attendent sur le sable",
      en: "The restaurants are waiting for you on the sand",
    },
    alt: {
      fr: "Des restaurants en bois posés sur le sable, à l'ombre des grands arbres, la mer juste derrière",
      en: "Wooden restaurants standing on the sand, in the shade of tall trees, with the sea just behind",
    },
  },
  {
    src: "/images/sainte-anne/transats.jpg",
    width: 1600,
    height: 1200,
    focus: [0.5, 1],
    goal: [0.62, 0.76],
    walls: 0.7,
    water: [0.7, 0.9],
    place: { fr: "La plage", en: "The beach" },
    sentence: {
      fr: "Une plage idéale pour les familles et les enfants",
      en: "An ideal beach for families and children",
    },
    alt: {
      fr: "Des transats alignés sur le sable blanc, à l'ombre des cocotiers, au bord d'un bassin calme",
      en: "A row of sun loungers on the white sand, under the palm trees, beside a calm pool",
    },
  },
  {
    src: "/images/sainte-anne/marche.jpg",
    width: 2000,
    height: 1162,
    focus: [0.42, 1],
    goal: [0.42, 0.56],
    walls: 0.8,
    place: { fr: "Le marché", en: "The market" },
    sentence: {
      fr: "Le marché et ses artisans sont à cinq minutes à pied",
      en: "The market and its crafts are a five-minute walk away",
    },
    alt: {
      fr: "Les étals du marché, nappes en madras, paniers et tissus sous les parasols",
      en: "Market stalls with madras cloths, baskets and fabrics under the parasols",
    },
  },
  {
    src: "/images/gallery/2026-10-31-12.jpg",
    width: 2000,
    height: 1333,
    focus: [0.48, 1],
    goal: [0.5, 0.56],
    walls: 1,
    place: { fr: "La maison", en: "The house" },
    sentence: {
      fr: "Et votre porte est à environ 40 mètres de l'eau",
      en: "And your door is about 40 metres from the water",
    },
    alt: {
      fr: "La maison rose et blanche au bout de l'allée, balcon à l'étage et terrasse au rez-de-chaussée",
      en: "The pink and white house at the end of the path, with a balcony upstairs and a terrace below",
    },
  },
  {
    src: "/images/sainte-anne/aube.jpg",
    width: 1600,
    height: 1200,
    focus: [0.5, 1],
    zoom: 1.2,
    goal: [0.5, 0.75],
    walls: 0.5,
    place: { fr: "L'aube", en: "Dawn" },
    sentence: {
      fr: "Demain, vous vous baignez au lever du soleil",
      en: "Tomorrow, you swim at sunrise",
    },
    alt: {
      fr: "Le soleil se lève sur la mer derrière cinq cocotiers",
      en: "The sun rises over the sea behind five palm trees",
    },
  },
];
