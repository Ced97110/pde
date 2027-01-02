import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { lodgingStructuredData, SITE_URL } from "@/content/business";
import { getDictionary, locales } from "@/content/dictionaries";
import { galleryGroups } from "@/content/gallery";
import { photoAlt } from "@/content/photoAlts";
import { units } from "@/content/units";

describe("titles and descriptions", () => {
  it("gives each page its own, short enough to be shown whole or nearly", () => {
    const pages = locales.flatMap((locale) => Object.values(getDictionary(locale).seo));
    expect(new Set(pages.map(({ title }) => title)).size).toBe(pages.length);
    expect(new Set(pages.map(({ description }) => description)).size).toBe(pages.length);
    for (const { title, description } of pages) {
      expect(title.length, title).toBeLessThanOrEqual(72);
      expect(description.length, description).toBeLessThanOrEqual(165);
    }
  });
});

describe("photographs of the galleries", () => {
  it("describes each one in both languages, no two alike", () => {
    const photos = galleryGroups.flatMap((group) => group.photos);
    for (const locale of locales) {
      expect(new Set(photos.map((src) => photoAlt(src)[locale])).size).toBe(photos.length);
    }
  });
});

describe("sitemap", () => {
  it("lists every page in both languages, each tied to its translation", () => {
    const entries = sitemap();
    expect(entries).toHaveLength(2 * (8 + units.length));
    expect(entries.find(({ url }) => url === `${SITE_URL}/en/tarifs`)?.alternates?.languages).toEqual({
      fr: `${SITE_URL}/fr/tarifs`,
      en: `${SITE_URL}/en/tarifs`,
      "x-default": `${SITE_URL}/fr/tarifs`,
    });
  });
});

describe("structured data", () => {
  it("names real pictures and the real prices, and declares no rating", () => {
    const data = lodgingStructuredData("fr");
    for (const url of data.image as string[]) {
      expect(existsSync(path.join(process.cwd(), "public", url.replace(SITE_URL, "")))).toBe(true);
    }
    expect(data.priceRange).toBe("330–665 € par semaine");
    expect(data).not.toHaveProperty("aggregateRating");
  });
});
