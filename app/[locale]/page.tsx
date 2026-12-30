import Image from "next/image";
import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/content/dictionaries";
import { units, type UnitSlug } from "@/content/units";
import { reviews } from "@/content/reviews";
import { lowestWeeklyRate, policies } from "@/content/pricing";
import { Lagoon } from "@/components/Lagoon";
import { BeachParallax } from "@/components/BeachParallax";
import { Manifesto } from "@/components/Manifesto";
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

// Share of the pane height where every photo's horizon must fall; the same value as --horizon in globals.css.
const HORIZON = 0.64;
// `horizon` is measured on each file, as a share of its height. `zoom` is the photo's height in pane heights:
// at least (1 - HORIZON) / (1 - horizon), or the photo would stop short of the bottom of the pane.
const HERO_PANES = [
  { src: "/images/plage/aube-deux-cocotiers.jpg", horizon: 0.724, zoom: 1.45, focusX: "50%", size: "wide" },
  { src: "/images/plage/cocotier-penche.jpg", horizon: 0.694, zoom: 1.2, focusX: "46%", size: "narrow" },
  { src: "/images/plage/lagon-et-cocotiers.jpg", horizon: 0.698, zoom: 1.2, focusX: "80%", size: "narrow" },
  { src: "/images/plage/rivage-au-soleil.jpg", horizon: 0.682, zoom: 1.2, focusX: "42%", size: "wide" },
] as const;
const STILL_PHOTO = "/images/plage/rivage-au-soleil.jpg";
const FEET_PHOTO = "/images/plage/pieds-hors-de-l-eau.jpg";
const HOST_PHOTO = "/images/hero/allee.jpg";
const CLOSING_PHOTO = "/images/plage/cinq-cocotiers.jpg";
const LONGEST_TRIP = 50;

function HeroPane({ pane }: { pane: (typeof HERO_PANES)[number] }) {
  return (
    <div data-reveal="photo" className={`hero-pane hero-pane-${pane.size}`}>
      <div
        className="hero-photo"
        style={{ top: `${((HORIZON - pane.horizon * pane.zoom) * 100).toFixed(2)}%`, height: `${pane.zoom * 100}%` }}
      >
        <Image src={pane.src} alt="" fill sizes="(min-width: 768px) 60vw, 150vw" style={{ objectPosition: `${pane.focusX} 50%` }} className="object-cover" />
      </div>
    </div>
  );
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    <>
      <ScrollReveal />

      <Lagoon
        labels={dict.hero.clock}
        still={<Image src={STILL_PHOTO} alt="" fill sizes="(min-width: 768px) 100vw, 180vw" preload className="object-cover" />}
        foot={
          <>
            <h1 className="hero-title">{dict.hero.subtitle}</h1>
            <Link href={`/${locale}/contact`} className="hero-book btn">
              <RollingLabel text={dict.nav.book} />
            </Link>
          </>
        }
      >
        <Manifesto text={dict.home.manifesto} />
      </Lagoon>

      <BeachParallax src={FEET_PHOTO} alt={dict.home.beachPhotoAlt} caption={typographic(dict.home.feetLine)} />

      <section id="gites" className="beach-cover relative bg-background px-[var(--page-margin)] py-20 sm:py-28">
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

      <div className="frieze" role="img" aria-label={dict.hero.photoAlt}>
        {HERO_PANES.map((pane) => (
          <HeroPane key={pane.src} pane={pane} />
        ))}
      </div>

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

      <section className="closing flex flex-col items-center px-[var(--page-margin)] pt-20 sm:pt-28">
        <p data-reveal className="section-title max-w-3xl text-center text-persienne">{typographic(dict.home.closingLine)}</p>
        <Link href={`/${locale}/contact`} className="btn btn-primary mt-8">
          <RollingLabel text={dict.nav.book} />
        </Link>
      </section>
      <div data-reveal="photo" className="relative mt-20 aspect-[4/5] sm:aspect-[12/5]">
        <Image src={CLOSING_PHOTO} alt={dict.home.closingPhotoAlt} fill sizes="(min-width: 768px) 100vw, 220vw" className="object-cover object-[58%_72%]" />
      </div>
    </>
  );
}
