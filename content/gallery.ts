import { units, type LocalizedText } from "./units";

export interface GalleryGroup {
  id: string;
  title: LocalizedText;
  // The page of the apartment, when the group shows one.
  unitSlug?: string;
  photos: string[];
}

const photo = (name: string): string => `/images/gallery/${name}.jpg`;

// Two rooms of Carambole that its own page does not show: attributed by the tiles and the orange wall, to confirm with the owner.
const MORE_OF_UNIT: Record<string, string[]> = {
  carambole: [photo("2026-10-14-47"), photo("2026-10-14-46")],
};

// The order a visitor asks his questions in: the sea, the place, then each apartment from the living room to the bathroom.
export const galleryGroups: GalleryGroup[] = [
  {
    id: "plage",
    title: { fr: "La plage", en: "The beach" },
    photos: ["2026-12-29-1", "2026-12-29-3", "2026-12-29-2", "2026-10-31-9", "2026-10-31-8", "2026-10-31-3-panorama"].map(photo),
  },
  {
    id: "residence",
    title: { fr: "La résidence et le jardin", en: "The residence and the garden" },
    photos: [
      "2026-10-31-12",
      "2026-10-31-11",
      "2026-10-31-1",
      "2026-10-31-2",
      "2026-10-14-69",
      "2026-10-14-71",
      "2026-10-31-13",
      "2026-10-31-14",
      "2026-10-31-16",
      "2026-10-31-20",
      "2026-10-31-24",
      "2026-10-31-22",
      "2026-10-31-23",
      "2026-10-14-38",
    ].map(photo),
  },
  ...units.map((unit) => ({
    id: unit.slug,
    title: { fr: unit.name, en: unit.name },
    unitSlug: unit.slug,
    photos: [...unit.photos, ...(MORE_OF_UNIT[unit.slug] ?? [])],
  })),
];
