import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookCta } from "@/components/BookCta";
import { UnitCard } from "@/components/UnitCard";
import { business } from "@/content/business";
import { getDictionary, isLocale } from "@/content/dictionaries";
import { units, type UnitSlug } from "@/content/units";

// Focus keeps the subject inside the crops, down to a phone screen. hoverIndex points into unit.photos,
// so the second photo always belongs to the same gîte.
// `photo` replaces the first photo of the gîte on its card: Carambole's is the same picture cut below the air conditioner.
const UNIT_CARD_PHOTOS: Record<UnitSlug, { focus: string; hoverIndex: number; hoverFocus: string; photo?: string }> = {
  sapotille: { focus: "42% 50%", hoverIndex: 4, hoverFocus: "32% 50%" },
  maracudja: { focus: "62% 50%", hoverIndex: 2, hoverFocus: "45% 50%" },
  carambole: { focus: "44% 50%", hoverIndex: 1, hoverFocus: "60% 50%", photo: "/images/cards/carambole.jpg" },
};

export async function generateMetadata({ params }: PageProps<"/[locale]/gites">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);

  return {
    title: `${dict.nav.units} — ${business.name}`,
    description: dict.home.introText,
  };
}

export default async function UnitsPage({ params }: PageProps<"/[locale]/gites">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="page">
      <h1 className="text-persienne">{dict.nav.units}</h1>
      <div className="units-grid -mx-[var(--page-margin)] mt-5 grid md:grid-cols-2">
        {units.map((unit, index) => (
          <UnitCard
            key={unit.slug}
            unit={unit}
            locale={locale}
            dict={dict}
            layout={index < 2 ? "portrait" : "landscape"}
            isFirstSeen={index === 0}
            photo={UNIT_CARD_PHOTOS[unit.slug].photo}
            photoFocus={UNIT_CARD_PHOTOS[unit.slug].focus}
            hoverPhoto={unit.photos[UNIT_CARD_PHOTOS[unit.slug].hoverIndex]}
            hoverPhotoFocus={UNIT_CARD_PHOTOS[unit.slug].hoverFocus}
          />
        ))}
      </div>
      <BookCta locale={locale} dict={dict} />
    </div>
  );
}
