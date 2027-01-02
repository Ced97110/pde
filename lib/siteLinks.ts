import type { Dictionary, Locale } from "@/content/dictionaries";

// The pages of the site, in one order, for the menu and for the footer.
export function siteLinks(locale: Locale, dict: Dictionary) {
  const base = `/${locale}`;
  return [
    { label: dict.nav.beach, href: `${base}#plage` },
    { label: dict.nav.unitsShort, href: `${base}/gites` },
    { label: dict.nav.gallery, href: `${base}/galerie` },
    { label: dict.nav.pricing, href: `${base}/tarifs` },
    { label: dict.nav.location, href: `${base}/situation` },
    { label: dict.nav.reviews, href: `${base}/avis` },
    { label: dict.nav.contact, href: `${base}/contact` },
  ];
}
