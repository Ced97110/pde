import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/business";
import { locales } from "@/content/dictionaries";
import { languageAlternates, sitePaths } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return sitePaths.flatMap((path) =>
    locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
      alternates: { languages: languageAlternates(path) },
    })),
  );
}
