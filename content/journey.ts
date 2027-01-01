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

// Each photograph proves its sentence and brings the visitor closer: the lagoon from afar, in the water, at its edge,
// on the sand, in the town, at the door. All of it is 40 m away, hence the last one: the swim at sunrise.
// Step 0 is the hero: its title is in the dictionaries.
export const journey: JourneyStep[] = [
  {
    src: "/images/hero/plage.jpg",
    width: 1920,
    height: 1280,
    focus: [0.5, 0.6],
    goal: [0.56, 0.55],
    walls: 0.35,
    water: [0.6, 1],
    place: { fr: "Le lagon", en: "The lagoon" },
    sentence: { fr: "", en: "" },
    alt: { fr: "", en: "" },
  },
  {
    src: "/images/sainte-anne/baignade.jpg",
    width: 1600,
    height: 1200,
    focus: [0.51, 1],
    goal: [0.44, 0.6],
    walls: 0.4,
    water: [0.64, 1],
    place: { fr: "La baignade", en: "The swim" },
    sentence: {
      fr: "Une eau calme, protégée par la barrière de corail",
      en: "Calm water, sheltered by the coral reef",
    },
    alt: {
      fr: "Trois baigneurs font le poirier : leurs jambes sortent de l'eau devant la plage et ses cocotiers",
      en: "Three swimmers doing handstands: their legs rise from the water in front of the beach and its palm trees",
    },
  },
  {
    src: "/images/sainte-anne/rivage.jpg",
    width: 1600,
    height: 1200,
    focus: [0.57, 1],
    goal: [0.53, 0.57],
    walls: 0.5,
    water: [0.68, 1],
    place: { fr: "Le rivage", en: "The shore" },
    sentence: {
      fr: "Les restaurants vous attendent sur le sable",
      en: "The restaurants are waiting for you on the sand",
    },
    alt: {
      fr: "Le rivage vu de l'eau claire : cocotiers, transats et un restaurant au toit de palmes",
      en: "The shore seen from the clear water: palm trees, sun loungers and a palm-roofed restaurant",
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
