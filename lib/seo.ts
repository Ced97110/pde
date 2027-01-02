import type { Metadata } from "next";
import { business, SITE_URL } from "@/content/business";
import { defaultLocale, getDictionary, locales } from "@/content/dictionaries";
import type { Dictionary, Locale } from "@/content/dictionaries";
import { units } from "@/content/units";

export type SeoPage = keyof Dictionary["seo"];

// The address of each page after the language. The sitemap and the metadata both read this list.
export const pagePaths: Record<SeoPage, string> = {
  home: "",
  units: "/gites",
  pricing: "/tarifs",
  gallery: "/galerie",
  location: "/situation",
  reviews: "/avis",
  reservation: "/reservation",
  contact: "/contact",
  legal: "/mentions-legales",
};

export const sitePaths: string[] = [...Object.values(pagePaths), ...units.map((unit) => `/gites/${unit.slug}`)];

const SHARE_SIZE = { width: 1200, height: 630 };

// The same page in each language, and the one to show to a visitor who reads neither.
export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(locales.map((locale) => [locale, `${SITE_URL}/${locale}${path}`])),
    "x-default": `${SITE_URL}/${defaultLocale}${path}`,
  };
}

interface PageSeo {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  // A picture of 1200 × 630 px in public/images/share.
  image?: { name: string; alt: string };
}

export function pageMetadata({ locale, path, title, description, image }: PageSeo): Metadata {
  const url = `${SITE_URL}/${locale}${path}`;
  const shared = image ?? { name: "residence", alt: business.tagline[locale] };

  return {
    title,
    description,
    // Without the question mark: /reservation?unit=… counts as /reservation.
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: business.name,
      locale: locale === "fr" ? "fr_FR" : "en_GB",
      images: [{ url: `${SITE_URL}/images/share/${shared.name}.jpg`, ...SHARE_SIZE, alt: shared.alt }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export function metadataOf(page: SeoPage, locale: Locale): Metadata {
  return pageMetadata({ locale, path: pagePaths[page], ...getDictionary(locale).seo[page] });
}
