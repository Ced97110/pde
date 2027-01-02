import type { LocalizedText } from "./units";

// What each photograph of the galleries shows, written from the photographs themselves.
// Read by screen readers and by image search: a new photograph needs its line here (refused by the tests otherwise).
const alts: Record<string, LocalizedText> = {
  "2026-12-29-1": { fr: "Coucher de soleil entre les cocotiers de la plage de Sainte-Anne", en: "Sunset between the coconut palms of Sainte-Anne beach" },
  "2026-12-29-3": { fr: "Cocotiers sur le sable de la plage de Sainte-Anne, en fin de journée", en: "Coconut palms on the sand of Sainte-Anne beach at the end of the day" },
  "2026-12-29-2": { fr: "Le lagon calme de Sainte-Anne sous les palmes d'un cocotier", en: "The calm lagoon of Sainte-Anne under the fronds of a coconut palm" },
  "2026-10-31-9": { fr: "Plage de Sainte-Anne sous le soleil, avec ses cocotiers et un bar de plage", en: "Sainte-Anne beach in the sun, with its coconut palms and a beach bar" },
  "2026-10-31-8": { fr: "Restaurant et étals au bord de la plage de Sainte-Anne", en: "Restaurant and stalls along Sainte-Anne beach" },
  "2026-10-31-3-panorama": { fr: "Vue large de la plage de Sainte-Anne, ses cocotiers et ses parasols", en: "Wide view of Sainte-Anne beach, its coconut palms and parasols" },
  "2026-10-31-12": { fr: "Façade de la résidence, avec le balcon à l'étage et la table au rez-de-chaussée", en: "Front of the residence, with the upstairs balcony and the table on the ground floor" },
  "2026-10-31-11": { fr: "Chemin herbeux entre les murs fleuris, vers la résidence", en: "Grassy path between flowering walls, towards the residence" },
  "2026-10-31-1": { fr: "Chemin bordé de bougainvilliers rouges, les cocotiers de la plage au bout", en: "Path lined with red bougainvillea, the palms of the beach at its end" },
  "2026-10-31-2": { fr: "Le chemin de la résidence, qui débouche sur la plage", en: "The path from the residence, opening onto the beach" },
  "2026-10-14-69": { fr: "Portail blanc ouvert sur l'allée de la résidence", en: "White gate open onto the drive of the residence" },
  "2026-10-14-71": { fr: "Allée bordée de bananiers et de manguiers", en: "Drive lined with banana and mango trees" },
  "2026-10-31-13": { fr: "Terrasse couverte du rez-de-chaussée et cour de la résidence", en: "Covered ground-floor terrace and courtyard of the residence" },
  "2026-10-31-14": { fr: "Kiosque ombragé du jardin, avec table et fauteuils", en: "Shaded garden shelter with a table and armchairs" },
  "2026-10-31-16": { fr: "Jardin à l'ombre d'un grand arbre, devant une terrasse", en: "Garden in the shade of a large tree, in front of a terrace" },
  "2026-10-31-20": { fr: "Grand arbre et bananiers dans le jardin de la résidence", en: "Large tree and banana plants in the garden of the residence" },
  "2026-10-31-24": { fr: "Fleur rouge tropicale dans le jardin", en: "Red tropical flower in the garden" },
  "2026-10-31-22": { fr: "Feuillage tropical du jardin, près du kiosque", en: "Tropical foliage in the garden, near the shelter" },
  "2026-10-31-23": { fr: "Bouton de fleur rouge parmi les feuilles du jardin", en: "Red flower bud among the leaves of the garden" },
  "2026-10-14-38": { fr: "Entrée du chemin fleuri, sous les cocotiers", en: "Entrance to the flowering path, under the coconut palms" },
  "2026-10-14-20": { fr: "Séjour avec table à manger et télévision, portes ouvertes sur l'extérieur", en: "Living room with dining table and television, doors open to the outside" },
  "2026-10-14-19": { fr: "Séjour avec clic-clac, télévision et table à manger", en: "Living room with sofa bed, television and dining table" },
  "2026-10-14-18": { fr: "Table à manger devant la cuisine équipée", en: "Dining table in front of the equipped kitchen" },
  "2026-10-14-17": { fr: "Cuisine équipée : plaques, four, micro-ondes et cafetière", en: "Equipped kitchen: hob, oven, microwave and coffee maker" },
  "2026-10-14-28": { fr: "Chambre avec grand lit en bois et fauteuil", en: "Bedroom with a wooden double bed and an armchair" },
  "2026-10-14-35-panorama": { fr: "Coin fauteuils et armoire de la chambre", en: "Sitting corner and wardrobe of the bedroom" },
  "2026-10-14-22": { fr: "Salle d'eau avec douche et lavabo", en: "Shower room with washbasin" },
  "2026-10-14-52": { fr: "Vue sur les cocotiers et la mer depuis la terrasse", en: "View of the coconut palms and the sea from the terrace" },
  "2026-10-14-53": { fr: "Chambre ouverte sur la terrasse et les cocotiers", en: "Bedroom opening onto the terrace and the coconut palms" },
  "2026-10-14-49": { fr: "Chambre avec grand lit, à côté de la terrasse", en: "Bedroom with a double bed, next to the terrace" },
  "2026-10-14-56": { fr: "Terrasse couverte avec table et cuisine rouge équipée", en: "Covered terrace with a table and an equipped red kitchen" },
  "2026-10-14-57": { fr: "Porte ouverte sur la terrasse et les arbres", en: "Door open to the terrace and the trees" },
  "2026-10-14-48": { fr: "Chambre avec grand lit, armoire à miroir et télévision", en: "Bedroom with a double bed, mirrored wardrobe and television" },
  "2026-10-14-51": { fr: "Chambre avec grand lit, commode, armoire et télévision au mur", en: "Bedroom with a double bed, chest of drawers, wardrobe and wall television" },
  "2026-10-14-60": { fr: "Salle d'eau avec douche, lavabo et WC", en: "Shower room with washbasin and toilet" },
  "2026-10-14-43": { fr: "Chambre climatisée avec grand lit, ouverte sur la terrasse côté jardin", en: "Air-conditioned bedroom with a double bed, opening onto the garden-side terrace" },
  "2026-10-14-42": { fr: "Terrasse couverte avec table et chaises, côté jardin", en: "Covered terrace with a table and chairs, garden side" },
  "2026-10-14-40": { fr: "Cuisine équipée sur la terrasse couverte", en: "Equipped kitchen on the covered terrace" },
  "2026-10-14-45": { fr: "Salle d'eau avec douche, lavabo et miroir", en: "Shower room with washbasin and mirror" },
  "2026-10-14-47": { fr: "Lavabo et rangements de la salle d'eau", en: "Washbasin and shelves of the shower room" },
  "2026-10-14-46": { fr: "WC de la salle d'eau", en: "Toilet of the shower room" },
};

export function photoAlt(src: string): LocalizedText {
  const name = src.slice(src.lastIndexOf("/") + 1).replace(/\.\w+$/, "");
  const alt = alts[name];
  if (!alt) throw new Error(`No description for the photograph ${src}: add it to content/photoAlts.ts`);
  return alt;
}
