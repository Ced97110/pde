import type { Locale } from "./dictionaries";

// The opening: the water of Les Eaux Bleues, followed from the sky down to the lagoon in seven steps.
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
}

const stills = ["/map/overview.webp", "/map/satellite-2048.jpg", "/map/detail-plage.jpg", "/images/aube/paysage.jpg", "/images/hero/plage.jpg", "/images/gallery/2026-12-29-2.jpg", "/images/aube/cocotier.jpg"];
const pale = [false, true, false, false, false, false, false];
const steps = (entries: Array<[string, string]>): DescentStep[] => entries.map(([name, text], index) => ({ name, text, still: stills[index], isPale: pale[index] }));

export const descent: Record<Locale, DescentText> = {
  fr: {
    language: "Français",
    chooseLanguage: "Langue",
    title: "L’eau des Eaux Bleues",
    from: "Tout part d’un éclat de soleil sur l’Atlantique, très haut au-dessus de la Guadeloupe.",
    to: "Suivez cette lumière. Elle devient nuage, puis goutte, et finit dans le lagon de Sainte-Anne, au pied de la résidence.",
    start: "Commencer",
    preparing: "Un instant…",
    scroll: "Défilez pour continuer",
    steps: steps([
      ["Le soleil", "Le soleil chauffe la mer."],
      ["Le nuage", "L’eau devient nuage."],
      ["La goutte", "Une goutte tombe."],
      ["L’aube", "Elle touche le lagon."],
      ["Sous la surface", "Ici, l’eau reste tiède."],
      ["Le fond", "Le sable est tout près."],
      ["L’étoile de mer", "Faites-la tourner."],
    ]),
    stepLabel: "Étape",
    toMap: "Voir l’île",
    mapTitle: "Où entrer ?",
    enter: "Entrer",
    wholeSite: "Toute la résidence",
    again: "Revoir la descente",
  },
  en: {
    language: "English",
    chooseLanguage: "Language",
    title: "The water of Les Eaux Bleues",
    from: "It all starts with a flash of sun on the Atlantic, high above Guadeloupe.",
    to: "Follow that light. It turns into a cloud, then a drop, and ends in the lagoon of Sainte-Anne, at the foot of the residence.",
    start: "Start",
    preparing: "One moment…",
    scroll: "Scroll to go on",
    steps: steps([
      ["The sun", "The sun warms the sea."],
      ["The cloud", "Water turns to cloud."],
      ["The drop", "One drop falls."],
      ["Dawn", "It meets the lagoon."],
      ["Under the surface", "Here the water stays warm."],
      ["The bottom", "The sand is close."],
      ["The starfish", "Turn it with a finger."],
    ]),
    stepLabel: "Step",
    toMap: "See the island",
    mapTitle: "Where to?",
    enter: "Enter",
    wholeSite: "The whole residence",
    again: "Watch the descent again",
  },
};

// The colour of each apartment: it fills the screen on the way in, and is the ground of the next screen.
export const unitColours: Record<string, string> = {
  sapotille: "#8a4b2a",
  maracudja: "#6b2d5c",
  carambole: "#b98a12",
};
