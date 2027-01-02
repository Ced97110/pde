import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookCta } from "@/components/BookCta";
import { Gallery } from "@/components/Gallery";
import { GalleryKeys } from "@/components/GalleryKeys";
import { getDictionary, isLocale } from "@/content/dictionaries";
import { galleryGroups } from "@/content/gallery";
import { metadataOf } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/galerie">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? metadataOf("gallery", locale) : {};
}

export default async function GalleryPage({ params }: PageProps<"/[locale]/galerie">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const total = galleryGroups.reduce((sum, group) => sum + group.photos.length, 0);
  const starts = galleryGroups.map((_, index) => galleryGroups.slice(0, index).reduce((sum, group) => sum + group.photos.length, 0));

  return (
    <div className="page">
      <h1 className="text-persienne">{dict.nav.gallery}</h1>
      <div id="gallery" className="mt-5 space-y-16">
        {galleryGroups.map((group, index) => {
          const start = starts[index];

          return (
            <section key={group.id} id={`photos-${group.id}`} className="gallery-group">
              <div className="flex items-baseline justify-between gap-6">
                <h2 className="text-persienne">{group.title[locale]}</h2>
                {group.unitSlug && (
                  <Link href={`/${locale}/gites/${group.unitSlug}`} className="text-sm underline underline-offset-4">
                    {dict.gallery.seeUnit}
                  </Link>
                )}
              </div>
              <div className="mt-5">
                <Gallery images={group.photos} locale={locale} labels={dict.gallery} altPrefix={group.unitSlug ? group.title[locale] : undefined} offset={start} total={total} />
              </div>
            </section>
          );
        })}
      </div>
      <GalleryKeys />
      <BookCta locale={locale} dict={dict} />
    </div>
  );
}
