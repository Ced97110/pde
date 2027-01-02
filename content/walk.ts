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
    shade: 0.48,
    place: { fr: "L'allée", en: "The path" },
    sentence: { fr: "Descendre à la mer pieds nus", en: "Walk down to the sea barefoot" },
    alt: {
      fr: "L'allée fleurie qui mène du portail à la plage, entre les palmiers",
      en: "The flowered path that leads from the gate to the beach, between the palm trees",
    },
  },
  {
    src: "/images/sainte-anne/baignade.jpg",
    focus: [0.515, 0.5],
    shade: 0.47,
    place: { fr: "Le lagon", en: "The lagoon" },
    sentence: { fr: "Vous baigner à toute heure", en: "Swim at any hour" },
    alt: {
      fr: "Trois paires de jambes dressées hors de l'eau, devant la plage et ses cocotiers",
      en: "Three pairs of legs sticking out of the water, off the beach and its coconut palms",
    },
  },
  {
    src: "/images/sainte-anne/nautique.jpg",
    focus: [0.29, 1],
    shade: 0.54,
    place: { fr: "La base nautique", en: "The water sports centre" },
    sentence: { fr: "Profiter des activités de la base nautique", en: "Enjoy the activities of the water sports centre" },
    alt: {
      fr: "Un voilier et des kayaks colorés posés sur le sable, un trimaran au mouillage dans l'eau turquoise",
      en: "A sailing dinghy and bright kayaks on the sand, a trimaran moored in the turquoise water",
    },
  },
  {
    src: "/images/sainte-anne/restaurants.jpg",
    focus: [0.27, 0.5],
    shade: 0.54,
    place: { fr: "Les restaurants", en: "The restaurants" },
    sentence: {
      fr: "Goûter les spécialités créoles (langoustes, accras, colombo, bokits, sorbet coco…) au bord du lagon",
      en: "Taste the Creole specialities (lobster, accras, colombo, bokits, coconut sorbet…) beside the lagoon",
    },
    alt: {
      fr: "Des restaurants en bois posés sur le sable, à l'ombre des grands arbres, la mer juste derrière",
      en: "Wooden restaurants standing on the sand, in the shade of tall trees, with the sea just behind",
    },
  },
  {
    src: "/images/sainte-anne/marche-plage.jpg",
    focus: [0.68, 0.5],
    shade: 0.52,
    place: { fr: "Le marché de la plage", en: "The beach market" },
    sentence: { fr: "Choisir vos épices au marché de la plage", en: "Choose your spices at the beach market" },
    alt: {
      fr: "Les étals du marché de la plage : épices, punchs et tissus madras sous les parasols",
      en: "The stalls of the beach market: spices, punches and madras cloth under the parasols",
    },
  },
  {
    // Also the second photograph of the town on the map (content/placeCards.ts).
    src: "/map/photos/bourg-boulevard.jpg",
    focus: [0.08, 0.5],
    shade: 0.5,
    place: { fr: "Le boulevard", en: "The boulevard" },
    sentence: { fr: "Flâner sur le boulevard, face au lagon", en: "Stroll along the boulevard, facing the lagoon" },
    alt: {
      fr: "Le boulevard de Sainte-Anne, ses cocotiers et le lagon turquoise au pied des rochers",
      en: "The boulevard of Sainte-Anne, its coconut palms and the turquoise lagoon at the foot of the rocks",
    },
  },
  {
    // The day ends with the story.
    src: "/images/sainte-anne/coucher-soleil.jpg",
    focus: [0.5, 0.5],
    shade: 0.52,
    place: { fr: "Le soir", en: "The evening" },
    sentence: { fr: "Finir la journée devant le coucher du soleil", en: "End the day in front of the sunset" },
    alt: {
      fr: "Le soleil se couche derrière les voiliers au mouillage, la mer et le sable dorés",
      en: "The sun setting behind the sailing boats at anchor, the sea and the sand turned to gold",
    },
  },
];
