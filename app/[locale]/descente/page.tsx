import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Descent } from "@/components/Descent";
import { menuProps } from "@/components/Header";
import { SiteMenu } from "@/components/SiteMenu";
import { business } from "@/content/business";
import { descent } from "@/content/descent";
import { getDictionary, isLocale } from "@/content/dictionaries";
import { units } from "@/content/units";

export async function generateMetadata({ params }: PageProps<"/[locale]/descente">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: `${descent[locale].title} — ${business.name}`, description: `${descent[locale].from} ${descent[locale].to}` };
}

// The opening: the water of the residence, followed from the sky down to the lagoon.
export default async function DescentPage({ params }: PageProps<"/[locale]/descente">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <Descent
      locale={locale}
      siteName={business.name}
      apartments={units.map(({ slug, name }) => ({ slug, name }))}
      menu={<SiteMenu {...menuProps(locale, dict)} />}
    />
  );
}
