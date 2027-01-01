import type { LocalizedText } from "./units";

// One picture of the mosaic, and the part of it to keep, as a CSS object-position.
interface MosaicTile {
  src: string;
  focus?: string;
  alt: LocalizedText;
}

export interface JourneyStep {
  src: string;
  width: number;
  height: number;
  // More photographs laid around this one, which stays in the middle and carries the words. Placed in app/globals.css
  // in this order; a screen held upright shows the first five.
  mosaic?: MosaicTile[];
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
  // How much darker the photograph gets under its words, when it needs less than the others (--shade in globals.css).
  shade?: number;
  // Words below the middle, when the middle is the subject.
  isLow?: boolean;
  place: LocalizedText;
  // One short line, or a text in paragraphs, parted by a line break.
  sentence: LocalizedText;
  alt: LocalizedText;
}

// Each photograph proves its sentence and brings the visitor closer: the lagoon from afar, at its edge, out on it, at the table,
// on the sand, in the town, at the door. The last one is the evening, back from the water.
// Steps 0 and 7 carry the owner's own texts, word for word.
export const journey: JourneyStep[] = [
  {
    src: "/images/hero/plage.jpg",
    width: 1920,
    height: 1280,
    focus: [0.5, 0.5],
    goal: [0.5, 0.5],
    walls: 0.3,
    shade: 0,
    mosaic: [
      {
        src: "/images/sainte-anne/mosaique/palmes.jpg",
        alt: { fr: "Les palmes des cocotiers vues d'en dessous, sur le ciel", en: "Coconut palms seen from below, against the sky" },
      },
      {
        src: "/images/sainte-anne/mosaique/rochers.jpg",
        focus: "50% 45%",
        alt: { fr: "Des voiliers sur l'eau turquoise, derrière les rochers", en: "Sailing boats on the turquoise water, beyond the rocks" },
      },
      {
        src: "/images/sainte-anne/mosaique/feuille.jpg",
        focus: "40% 55%",
        alt: { fr: "Une palme au-dessus de l'eau verte, le long des rochers", en: "A palm leaf over the green water, along the rocks" },
      },
      {
        src: "/images/sainte-anne/mosaique/deux-cocotiers.jpg",
        focus: "50% 35%",
        alt: { fr: "Deux grands cocotiers à contre-jour sur le sable", en: "Two tall coconut palms on the sand, against the light" },
      },
      {
        src: "/images/sainte-anne/rivage.jpg",
        focus: "40% 50%",
        alt: { fr: "Les cocotiers du rivage et leur reflet dans l'eau claire", en: "The palms of the shore and their reflection in the clear water" },
      },
      {
        src: "/images/sainte-anne/mosaique/cocotier-seul.jpg",
        focus: "50% 45%",
        alt: { fr: "Un cocotier seul au bout de la digue de rochers", en: "A lone coconut palm at the end of the rocky breakwater" },
      },
      {
        src: "/images/sainte-anne/mosaique/promenade.jpg",
        focus: "50% 60%",
        alt: { fr: "La promenade du bord de mer, à l'ombre d'un cocotier", en: "The seafront promenade, in the shade of a coconut palm" },
      },
      {
        src: "/images/sainte-anne/baignade.jpg",
        focus: "50% 60%",
        alt: { fr: "Trois paires de jambes dressées hors de l'eau, devant la plage", en: "Three pairs of legs sticking out of the water, off the beach" },
      },
    ],
    place: { fr: "Le lagon", en: "The lagoon" },
    sentence: {
      fr: "La plage du bourg à Sainte-Anne est la plus belle plage de Guadeloupe : sable blanc fin, eau turquoise protégée par la barrière de corail, cocotiers penchés, petites criques…\nAprès une journée de farniente ou d'exploration de l'île, rentrez admirer les couchers de soleil exceptionnels sur les crêtes de la Basse-Terre, Marie-Galante et l'archipel des Saintes puis laissez-vous bercer par le chant des grenouilles une fois la nuit tombée.",
      en: "The town beach of Sainte-Anne is the most beautiful beach in Guadeloupe: fine white sand, turquoise water sheltered by the coral reef, leaning coconut palms, small coves…\nAfter a day spent lazing or exploring the island, come home to admire the exceptional sunsets over the ridges of Basse-Terre, Marie-Galante and the Saintes archipelago, then let the song of the frogs lull you once night has fallen.",
    },
    alt: {
      fr: "La plage du bourg de Sainte-Anne : eau turquoise, sable clair, rangée de cocotiers et baigneurs",
      en: "The town beach of Sainte-Anne: turquoise water, pale sand, a row of coconut palms and swimmers",
    },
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
    src: "/images/sainte-anne/nautique.jpg",
    width: 2000,
    height: 1278,
    focus: [0.29, 1],
    goal: [0.56, 0.66],
    walls: 0.5,
    water: [0.64, 0.95],
    place: { fr: "Les activités nautiques", en: "Water sports" },
    sentence: {
      fr: "Partez à la voile ou en kayak depuis la plage",
      en: "Set off from the beach under sail or by kayak",
    },
    alt: {
      fr: "Un voilier et des kayaks colorés posés sur le sable, un trimaran au mouillage dans l'eau turquoise",
      en: "A sailing dinghy and bright kayaks on the sand, a trimaran moored in the turquoise water",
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
    src: "/images/sainte-anne/couchant.jpg",
    width: 2000,
    height: 1324,
    focus: [0.42, 1],
    goal: [0.49, 0.55],
    walls: 0.5,
    shade: 0.36,
    isLow: true,
    place: { fr: "Le couchant", en: "Sunset" },
    sentence: {
      fr: "Un havre de paix où le rythme des vagues, la douceur des alizés et la magie des couchers de soleil sur la Basse-Terre font de chaque journée un souvenir inoubliable.",
      en: "A haven of peace where the rhythm of the waves, the soft trade winds and the magic of the sunsets over Basse-Terre make every day an unforgettable memory.",
    },
    alt: {
      fr: "Le soleil se couche derrière les voiliers au mouillage, des montagnes à l'horizon, le sable doré au bord de l'eau",
      en: "The sun sets behind the boats at anchor, mountains on the horizon, golden sand at the water's edge",
    },
  },
];
