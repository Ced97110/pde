import { BookCta } from "@/components/BookCta";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/content/dictionaries";
import { business } from "@/content/business";
import { typographic } from "@/lib/typography";

export default async function LocationPage({ params }: PageProps<"/[locale]/situation">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <div className="page">
      <h1 className="text-persienne">{dict.location.title}</h1>
      <p className="reading mt-5">
        {typographic(business.alternateName)}, {business.address.street}, {business.address.postalCode} {business.address.city},{" "}
        {business.address.region}
      </p>

      <Image
        src="/images/aube/cocotier.jpg"
        alt={typographic(dict.location.photoAlt)}
        width={1600}
        height={1200}
        sizes="100vw"
        className="mt-16 aspect-[4/3] w-full object-cover md:aspect-[2/1] md:object-[50%_80%]"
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
  );
}
