import type { Locale } from "./dictionaries";

// The opening: the water of Les Eaux Bleues, followed from the sky down to the lagoon in seven steps.
export interface DescentStep {
  name: string;
  // Two or three short sentences.
  text: string;
  // The still picture shown when the 3D scene cannot run.
  still: string;
  // Whether the ground behind the text is pale, so that the ink turns dark.
  isPale: boolean;
}

export interface DescentText {
  language: string;
  chooseLanguage: string;
  withSound: string;
  withoutSound: string;
  title: string;
  from: string;
  to: string;
  start: string;
  preparing: string;
  scroll: string;
  soundOn: string;
  soundOff: string;
  steps: DescentStep[];
  stepLabel: string;
  photoAlt: string;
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
    withSound: "Avec le son",
    withoutSound: "Sans le son",
    title: "L’eau des Eaux Bleues",
    from: "Tout part d’un éclat de soleil sur l’Atlantique, très haut au-dessus de la Guadeloupe.",
    to: "Suivez cette lumière. Elle devient nuage, puis goutte, et finit dans le lagon de Sainte-Anne, au pied de la résidence.",
    start: "Commencer",
    preparing: "Un instant…",
    scroll: "Défilez pour continuer",
    soundOn: "Son",
    soundOff: "Son coupé",
    steps: steps([
      ["Le soleil", "Gardez l’œil sur cette lumière. Le soleil chauffe l’océan, et l’eau s’élève, invisible, au-dessus de l’archipel."],
      ["Le nuage", "L’alizé la pousse vers la Guadeloupe. En montant, l’air refroidit, et l’eau devient nuage."],
      ["La goutte", "Le nuage s’alourdit au-dessus de Sainte-Anne. Une goutte s’en détache. Elle tombe vers la plage."],
      ["L’aube", "Le jour se lève sur le lagon. La goutte porte déjà la mer en elle. Elle touche l’eau sans un bruit."],
      ["Sous la surface", "La voilà dans le lagon. L’air qu’elle emporte remonte en bulle. Ici, l’eau reste tiède toute l’année."],
      ["Le fond", "Le lagon est peu profond : le sable est tout près. Un coquillage s’y repose. Le récif, au large, retient les vagues."],
      ["L’étoile de mer", "Elle vit sur ce sable, devant la plage de la résidence. Faites-la tourner du bout du doigt. Demain matin, vous marcherez jusqu’à elle."],
    ]),
    stepLabel: "Étape",
    photoAlt: "La plage de Sainte-Anne au petit matin, vue depuis le sable.",
    toMap: "Voir l’île",
    mapTitle: "Où entrer ?",
    enter: "Entrer",
    wholeSite: "Toute la résidence",
    again: "Revoir la descente",
  },
  en: {
    language: "English",
    chooseLanguage: "Language",
    withSound: "With sound",
    withoutSound: "Without sound",
    title: "The water of Les Eaux Bleues",
    from: "It all starts with a flash of sun on the Atlantic, high above Guadeloupe.",
    to: "Follow that light. It turns into a cloud, then a drop, and ends in the lagoon of Sainte-Anne, at the foot of the residence.",
    start: "Start",
    preparing: "One moment…",
    scroll: "Scroll to go on",
    soundOn: "Sound",
    soundOff: "Sound off",
    steps: steps([
      ["The sun", "Keep your eye on this light. The sun warms the ocean, and water rises, unseen, above the islands."],
      ["The cloud", "The trade wind pushes it towards Guadeloupe. As it climbs the air cools, and the water becomes a cloud."],
      ["The drop", "The cloud grows heavy over Sainte-Anne. One drop lets go. It falls towards the beach."],
      ["Dawn", "Day breaks over the lagoon. The drop already holds the sea. It touches the water without a sound."],
      ["Under the surface", "Now it is in the lagoon. The air it carried rises as a bubble. Here the water stays warm all year."],
      ["The bottom", "The lagoon is shallow: the sand is close. A shell rests on it. The reef, further out, holds back the waves."],
      ["The starfish", "It lives on this sand, off the beach of the residence. Turn it with a fingertip. Tomorrow morning you will walk out to it."],
    ]),
    stepLabel: "Step",
    photoAlt: "The beach of Sainte-Anne early in the morning, seen from the sand.",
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
