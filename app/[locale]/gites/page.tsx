import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookCta } from "@/components/BookCta";
import { UnitCard } from "@/components/UnitCard";
import { getDictionary, isLocale } from "@/content/dictionaries";
import { units, type UnitSlug } from "@/content/units";
import { metadataOf } from "@/lib/seo";

// `hoverIndex` points into unit.photos, so the second photo always belongs to the same gîte.
// `photo` replaces the first photo of the gîte on its card: Carambole's is the same picture cut below the air conditioner.
const UNIT_CARD_PHOTOS: Record<UnitSlug, { hoverIndex: number; photo?: string }> = {
  sapotille: { hoverIndex: 4 },
  maracudja: { hoverIndex: 2 },
  carambole: { hoverIndex: 1, photo: "/images/cards/carambole.jpg" },
};

export async function generateMetadata({ params }: PageProps<"/[locale]/gites">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? metadataOf("units", locale) : {};
}

export default async function UnitsPage({ params }: PageProps<"/[locale]/gites">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="page">
      <h1 className="text-persienne">{dict.nav.units}</h1>
      {/* Three equal cards, side by side: the visitor comes here to compare, then to choose. */}
      <div className="units-grid mt-5 grid gap-x-3 gap-y-10 lg:grid-cols-3">
        {units.map((unit, index) => (
          <UnitCard
            key={unit.slug}
            unit={unit}
            locale={locale}
            dict={dict}
            variant="choice"
            isFirstSeen={index === 0}
            photo={UNIT_CARD_PHOTOS[unit.slug].photo}
            hoverPhoto={unit.photos[UNIT_CARD_PHOTOS[unit.slug].hoverIndex]}
          />
        ))}
      </div>
      <BookCta locale={locale} dict={dict} />
    </div>
  );
}
