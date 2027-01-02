import type { Metadata } from "next";
import { BookCta } from "@/components/BookCta";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/content/dictionaries";
import { business } from "@/content/business";
import { IslandMap } from "@/components/IslandMap";
import { typographic } from "@/lib/typography";
import { metadataOf } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/situation">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? metadataOf("location", locale) : {};
}

export default async function LocationPage({
  params,
}: PageProps<"/[locale]/situation">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <>
      <div className="page">
        <h1 className="text-persienne">{dict.location.title}</h1>
        <p className="reading mt-5">
          {typographic(business.alternateName)}, {business.address.street},{" "}
          {business.address.postalCode} {business.address.city},{" "}
          {business.address.region}
        </p>
      </div>

      {/* The same map as on the home page: here it answers the question of the page. */}
      <section className="distances evening pt-20 sm:pt-28">
        <div className="distances-title px-[var(--page-margin)]">
          <h2 className="section-title text-persienne">
            {dict.distances.title}
          </h2>
        </div>
        <IslandMap locale={locale} text={dict.map} labels={dict.distances} />
      </section>

      <div className="page">
        <Image
          src="/images/aube/cocotier.jpg"
          alt={typographic(dict.location.photoAlt)}
          width={1600}
          height={1200}
          sizes="100vw"
          className="aspect-[4/3] w-full object-cover md:aspect-[2/1] md:object-[50%_80%]"
        />

        <div className="reading mt-16 space-y-4">
          <p>{dict.location.haven}</p>
          <p>{dict.location.families}</p>
          <p>{dict.location.text1}</p>
          <p>{dict.location.text2}</p>
          <p>{dict.location.text3}</p>
        </div>
        <BookCta locale={locale} dict={dict} />
      </div>
    </>
  );
}
