import Image from "next/image";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/content/dictionaries";
import { units, type UnitSlug } from "@/content/units";
import { reviews } from "@/content/reviews";
import { lowestWeeklyRate, policies } from "@/content/pricing";
import { PhotoWalk, type WalkPhoto } from "@/components/PhotoWalk";
import { ReviewCard } from "@/components/ReviewCard";
import { RollingLabel } from "@/components/RollingLabel";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ScrollWords } from "@/components/ScrollWords";
import { CueArrow } from "@/components/CueArrow";
import { typographic } from "@/lib/typography";

// hoverIndex points into unit.photos, so the second photo always belongs to the same gîte.
const UNIT_CARD_PHOTOS: Record<UnitSlug, { focus: string; hoverIndex: number; hoverFocus: string }> = {
  sapotille: { focus: "42% 50%", hoverIndex: 4, hoverFocus: "32% 50%" },
  maracudja: { focus: "62% 50%", hoverIndex: 2, hoverFocus: "45% 50%" },
  carambole: { focus: "72% 50%", hoverIndex: 1, hoverFocus: "60% 50%" },
};
const LARGEST_AREA = Math.max(...units.map((unit) => unit.surfaceAreaM2));
// A photo's side grows as the square root of the floor area, so its surface on screen is in proportion.
const unitScale = (areaM2: number): number => Math.sqrt(areaM2 / LARGEST_AREA);

// The owner's photos of the town beach, in the order of the walk. The first carries the title.
const WALK: WalkPhoto[] = [
  { src: "/images/plage/rivage-au-soleil.jpg", focusX: 0.6, focusY: 0.62 },
  { src: "/images/plage/cocotier-penche.jpg", focusX: 0.47, focusY: 0.6 },
  { src: "/images/plage/lagon-et-cocotiers.jpg", focusX: 0.78, focusY: 0.6 },
  { src: "/images/plage/palme-et-lagon.jpg", focusX: 0.5, focusY: 0.6 },
  { src: "/images/plage/cinq-cocotiers.jpg", focusX: 0.5, focusY: 0.7 },
  { src: "/images/plage/pieds-hors-de-l-eau.jpg", focusX: 0.5, focusY: 0.75 },
];
// The nine photos as a mosaic of three columns. `drift` is how far a column travels, in pixels, while it crosses
// the screen: columns moving at different speeds give the mosaic its depth. `ratio` is the frame, width / height.
const MOSAIC = [
  {
    drift: 40,
    tiles: [
      { src: "/images/plage/rivage-au-soleil.jpg", ratio: "4 / 3" },
      { src: "/images/plage/aube-deux-cocotiers.jpg", ratio: "3 / 4" },
      { src: "/images/plage/cocoteraie.jpg", ratio: "4 / 3" },
    ],
  },
  {
    drift: -70,
    tiles: [
      { src: "/images/plage/cocotier-penche.jpg", ratio: "4 / 3" },
      { src: "/images/plage/pieds-hors-de-l-eau.jpg", ratio: "4 / 3" },
      { src: "/images/plage/place-de-sable.jpg", ratio: "4 / 3" },
    ],
  },
  {
    drift: 90,
    tiles: [
      { src: "/images/plage/palme-et-lagon.jpg", ratio: "4 / 3" },
      { src: "/images/plage/cinq-cocotiers.jpg", ratio: "3 / 4" },
      { src: "/images/plage/lagon-et-cocotiers.jpg", ratio: "4 / 3" },
    ],
  },
] as const;
const HOST_PHOTO = "/images/hero/allee.jpg";
const LONGEST_TRIP = 50;

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const alts: Record<string, string> = {
    [WALK[0].src]: dict.home.heroPhotoAlt,
    ...Object.fromEntries(dict.home.walk.map((caption, index) => [WALK[index + 1].src, caption.alt])),
    "/images/plage/aube-deux-cocotiers.jpg": dict.home.shorePhotoAlt,
    "/images/plage/cocoteraie.jpg": dict.home.villagePhotoAlt,
    "/images/plage/place-de-sable.jpg": dict.home.closingPhotoAlt,
  };

  return (
    <>
      <ScrollReveal />

      <div className="walk" data-live="false">
        <PhotoWalk photos={WALK} />
        {WALK.map((photo, index) => {
          const caption = index === 0 ? null : dict.home.walk[index - 1];
          return (
            <section key={photo.src} className={index === 0 ? "walk-step hero" : "walk-step"}>
              <div className="walk-photo">
                <Image
                  src={photo.src}
                  alt={caption ? caption.alt : dict.home.heroPhotoAlt}
                  fill
                  sizes="(min-width: 768px) 100vw, 250vw"
                  preload={index === 0}
                  style={{ objectPosition: `${photo.focusX * 100}% ${photo.focusY * 100}%` }}
                  className="object-cover"
                />
              </div>
              <div className="walk-label">
                <p className="label walk-count">
                  {index + 1} / {WALK.length}
                </p>
                {caption ? (
                  <p className="walk-line">{typographic(caption.line)}</p>
                ) : (
                  <>
                    <h1 className="hero-title">{dict.hero.subtitle}</h1>
                    <p className="mt-4 hidden max-w-md sm:block">{dict.home.manifesto}</p>
                    <Link href={`/${locale}/contact`} className="hero-book btn btn-primary mt-6">
                      <RollingLabel text={dict.nav.book} />
                    </Link>
                  </>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <section id="gites" className="relative bg-background px-[var(--page-margin)] py-20 sm:py-28">
        <ScrollWords text={dict.home.unitsTitle} className="section-title text-center text-persienne" />
        <p className="label mt-5 text-center text-muted">{dict.home.scaleNote}</p>
        <div
          className="units-scale mt-12"
          style={{ "--columns": units.map((unit) => `${unitScale(unit.surfaceAreaM2).toFixed(3)}fr`).join(" ") } as CSSProperties}
        >
          {units.map((unit) => {
            const photo = UNIT_CARD_PHOTOS[unit.slug];
            return (
              <Link
                key={unit.slug}
                href={`/${locale}/gites/${unit.slug}`}
                className="unit-card scale-card"
                style={{ "--scale": unitScale(unit.surfaceAreaM2).toFixed(3) } as CSSProperties}
              >
                <div data-reveal="photo" className="scale-photo">
                  <Image
                    src={unit.photos[0]}
                    alt={`${unit.name} — ${unit.floor[locale]}`}
                    fill
                    sizes="(min-width: 768px) 60vw, 150vw"
                    style={{ objectPosition: photo.focus }}
                    className="object-cover"
                  />
                  <div className="unit-card-alt absolute inset-0">
                    <Image
                      src={unit.photos[photo.hoverIndex]}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 60vw, 150vw"
                      style={{ objectPosition: photo.hoverFocus }}
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="scale-caption">
                  <p className="scale-area title-type text-persienne">
                    {unit.surfaceAreaM2} {dict.units.surface}
                  </p>
                  <h3 className="unit-card-caption text-persienne">{unit.name}</h3>
                  <p className="text-muted">
                    {unit.capacity} {dict.units.capacity} · {unit.floor[locale]}
                  </p>
                  <p>
                    {dict.units.from} {lowestWeeklyRate(unit.slug)} € {dict.pricing.perWeekShort}
                  </p>
                  <CueArrow className="unit-card-cue mt-2 text-persienne" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="shore px-[var(--page-margin)] py-20 sm:py-28">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-x-3">
          <h2 data-reveal className="section-title max-w-xl text-persienne lg:pr-12">{typographic(dict.home.beachTitle)}</h2>
          <div data-reveal className="max-w-xl">
            {dict.home.beachText.map((paragraph) => (
              <p key={paragraph} className="mb-5">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <div className="mosaic mt-12">
          {MOSAIC.map((column, index) => (
            <div key={column.drift} className={`mosaic-column mosaic-column-${index + 1}`} data-drift={column.drift}>
              {column.tiles.map((tile) => (
                <div key={tile.src} data-reveal="photo" className="mosaic-tile" style={{ "--ratio": tile.ratio } as CSSProperties}>
                  <Image src={tile.src} alt={alts[tile.src]} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
                </div>
              ))}
            </div>
          ))}
        </div>

        <h3 data-reveal className="mt-16 text-persienne">
          {typographic(dict.home.aroundTitle)}
        </h3>
        <ol className="around mt-5">
          {dict.home.around.map((trip) => (
            <li
              key={trip.text}
              data-reveal
              className="around-row"
              style={{ "--share": (trip.minutes / LONGEST_TRIP).toFixed(2) } as CSSProperties}
            >
              <p className="around-time">
                <span className="title-type text-persienne">{trip.minutes}</span>{" "}
                <span className="label text-muted">
                  {dict.home.aroundUnit} {trip.onFoot ? dict.home.aroundOnFoot : dict.home.aroundByCar}
                </span>
              </p>
              <p>{trip.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="host grid min-h-svh gap-10 px-[var(--page-margin)] py-20 sm:py-28 lg:grid-cols-2 lg:gap-x-3">
        <div data-reveal className="host-text flex flex-col justify-between gap-10 lg:pr-12">
          <div className="max-w-xl">
            <h2 className="section-title text-persienne">{dict.home.hostTitle}</h2>
            <p className="mt-5">{dict.home.hostText}</p>
            <p className="mt-5">{dict.home.creoleFlourish}</p>
          </div>
          <ul>
            {policies.includedServices[locale].map((service) => (
              <li key={service} className="border-t border-line py-3 last:border-b">
                {service}
              </li>
            ))}
          </ul>
        </div>
        <div data-reveal="photo" className="host-photo relative aspect-[4/5] overflow-hidden sm:aspect-[3/2] lg:aspect-auto">
          <Image
            src={HOST_PHOTO}
            alt={dict.home.hostPhotoAlt}
            fill
            sizes="(min-width: 1024px) 80vw, (min-width: 640px) 100vw, 170vw"
            className="object-cover"
          />
        </div>
      </section>

      <section className="reviews flex min-h-[70svh] flex-col px-[var(--page-margin)] py-20 sm:py-28">
        <h2 data-reveal className="section-title text-right text-persienne">
          {typographic(dict.home.reviewsTitle)}
        </h2>
        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-x-3">
          {reviews.slice(0, 2).map((review, index) => (
            <div data-reveal key={review.author} className={index === 1 ? "lg:mt-24" : undefined}>
              <ReviewCard review={review} locale={locale} dict={dict} large />
            </div>
          ))}
        </div>
        <Link href={`/${locale}/avis`} className="mt-10 self-end py-0.5 text-accent underline underline-offset-4">
          {dict.home.reviewsCta}
        </Link>
      </section>

      <section className="closing flex flex-col items-center px-[var(--page-margin)] py-20 sm:py-28">
        <p data-reveal className="section-title max-w-3xl text-center text-persienne">{typographic(dict.home.closingLine)}</p>
        <Link href={`/${locale}/contact`} className="btn btn-primary mt-8">
          <RollingLabel text={dict.nav.book} />
        </Link>
      </section>
    </>
  );
}
