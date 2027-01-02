import { weeklyRates } from "./pricing";

export type Locale = "fr" | "en";

// The address of the site on line, without a slash at the end. Canonical links, sitemap, shared links and structured data
// all read it: to move to a domain name, change this line only, then redirect the former address to the new one.
export const SITE_URL = "https://pde-rho.vercel.app";

export const business = {
  name: "Les Eaux Bleues",
  alternateName: "Résidence Les Eaux Bleues",
  tagline: {
    fr: "Appartements en bord de mer à Sainte-Anne, Guadeloupe",
    en: "Seaside holiday rentals in Sainte-Anne, Guadeloupe",
  },
  address: {
    street: "Boulevard Georges Mandel",
    postalCode: "97180",
    city: "Sainte-Anne",
    region: "Guadeloupe",
  },
  contact: {
    phone: "+590 690 50 34 58",
    phoneDisplay: "0690 50 34 58",
    contactName: "Marie-Claude",
    email: "residenceleseauxbleues@gmail.com",
    carRentalPartnerPhone: "06 46 64 45 13",
  },
  // TODO (user to confirm): no GPS coordinates or social media links were
  // found on the current site. Add Instagram/Facebook/WhatsApp here once available.
  social: {
    instagram: null,
    facebook: null,
    whatsapp: null,
  },
  legal: {
    owner: "Panol (particulier)",
    host: "OVH, 2 rue Kellermann, 59100 Roubaix",
    // TODO: no SIRET found on the current site — confirm before publishing mentions légales.
    siret: null,
  },
} as const;

function priceRange(locale: Locale): string {
  const prices = weeklyRates.flatMap(({ high, mid, low }) => [high, mid, low]);
  return `${Math.min(...prices)}–${Math.max(...prices)} € ${locale === "fr" ? "par semaine" : "per week"}`;
}

// No coordinates: the position of the house is an estimate (_ref/carte/lieux.json) until the owner confirms it.
// No rating either: the three reviews have neither date nor source.
export function lodgingStructuredData(locale: Locale): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": `${SITE_URL}/#residence`,
    url: `${SITE_URL}/${locale}`,
    image: ["residence", "maracudja", "sapotille", "carambole"].map((name) => `${SITE_URL}/images/share/${name}.jpg`),
    priceRange: priceRange(locale),
    name: business.name,
    alternateName: business.alternateName,
    description: business.tagline[locale],
    telephone: business.contact.phone,
    email: business.contact.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address.street,
      postalCode: business.address.postalCode,
      addressLocality: business.address.city,
      addressRegion: business.address.region,
      addressCountry: "GP",
    },
  };
}
