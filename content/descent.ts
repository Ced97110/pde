import type { Locale } from "./dictionaries";

// The opening: from the sky down to the beach of Sainte-Anne, then a day there, in the owner's words.
export interface DescentStep {
  name: string;
  // One sentence of a few short words: it is set very large, under the thing at the centre.
  text: string;
  // The still picture shown when the 3D scene cannot run.
  still: string;
  // Whether the ground behind the text is pale, so that the ink turns dark.
  isPale: boolean;
}

export interface DescentText {
  language: string;
  chooseLanguage: string;
  title: string;
  from: string;
  to: string;
  start: string;
  preparing: string;
  scroll: string;
  steps: DescentStep[];
  stepLabel: string;
  toMap: string;
  mapTitle: string;
  enter: string;
  wholeSite: string;
  again: string;
  pause: string;
  play: string;
}

const shot = (name: string) => `/images/descente/${name}.jpg`;
const stills = ["/images/descente/ouverture.jpg", "/map/detail-plage.jpg", ...["matin", "lagon", "plage", "nautique", "restaurants", "marche", "allee", "soir", "nuit"].map(shot)];
const steps = (entries: Array<[string, string]>): DescentStep[] => entries.map(([name, text], index) => ({ name, text, still: stills[index], isPale: false }));

export const descent: Record<Locale, DescentText> = {
  fr: {
    language: "Français",
    chooseLanguage: "Langue",
    title: "Les Eaux Bleues",
    from: "Directement sur la plus belle plage de l’île.",
    to: "Du ciel jusqu’à votre porte, puis une journée à Sainte-Anne.",
    start: "Commencer",
    preparing: "Un instant…",
    scroll: "Défilez pour continuer",
    steps: steps([
      ["Guadeloupe", "Résidence Les Eaux Bleues."],
      ["Sainte-Anne", "La plage du bourg, à Sainte-Anne."],
      ["Le matin", "Nager au lever du soleil."],
      ["Le lagon", "Une eau turquoise protégée par la barrière de corail."],
      ["La plage", "La plus belle plage de l’île."],
      ["La base nautique", "Voile, kayak, baignade à toute heure."],
      ["Au bord du lagon", "Langoustes, accras, sorbet coco."],
      ["À 5 mn à pied", "Marché, fruits tropicaux, artisanat."],
      ["Votre appartement", "Directement sur la plage."],
      ["Le soir", "Le coucher de soleil sur la Basse-Terre."],
      ["La nuit tombée", "Le chant des grenouilles."],
    ]),
    stepLabel: "Étape",
    toMap: "Voir l’île",
    mapTitle: "Où entrer ?",
    enter: "Entrer",
    wholeSite: "Toute la résidence",
    again: "Revoir la descente",
    pause: "Pause",
    play: "Lecture",
  },
  en: {
    language: "English",
    chooseLanguage: "Language",
    title: "Les Eaux Bleues",
    from: "Right on the finest beach of the island.",
    to: "From the sky down to your door, then a day in Sainte-Anne.",
    start: "Start",
    preparing: "One moment…",
    scroll: "Scroll to go on",
    steps: steps([
      ["Guadeloupe", "Résidence Les Eaux Bleues."],
      ["Sainte-Anne", "The town beach of Sainte-Anne."],
      ["Morning", "A swim at sunrise."],
      ["The lagoon", "Turquoise water sheltered by the coral reef."],
      ["The beach", "The finest beach on the island."],
      ["The water sports centre", "Sailing, kayaks, a swim at any hour."],
      ["By the lagoon", "Lobster, accras, coconut sorbet."],
      ["A 5-minute walk", "Market, tropical fruit, crafts."],
      ["Your apartment", "Right on the beach."],
      ["Evening", "Sunset over Basse-Terre."],
      ["After dark", "The song of the frogs."],
    ]),
    stepLabel: "Step",
    toMap: "See the island",
    mapTitle: "Where to?",
    enter: "Enter",
    wholeSite: "The whole residence",
    again: "Watch the descent again",
    pause: "Pause",
    play: "Play",
  },
};

// The colour of each apartment: it fills the screen on the way in, and is the ground of the next screen.
export const unitColours: Record<string, string> = {
  sapotille: "#8a4b2a",
  maracudja: "#6b2d5c",
  carambole: "#b98a12",
};
