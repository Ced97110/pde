import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/content/dictionaries";
import { units, type UnitSlug } from "@/content/units";
import { reviews } from "@/content/reviews";
import { policies } from "@/content/pricing";
import { HeroIntro } from "@/components/HeroIntro";
import { BeachParallax } from "@/components/BeachParallax";
import { IslandMap } from "@/components/IslandMap";
import { Journey } from "@/components/Journey";
import { Manifesto } from "@/components/Manifesto";
import { Nightfall } from "@/components/Nightfall";
import { ReviewCard } from "@/components/ReviewCard";
import { RollingLabel } from "@/components/RollingLabel";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ScrollWords } from "@/components/ScrollWords";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Sunrise } from "@/components/Sunrise";
import { UnitCard } from "@/components/UnitCard";
import { HERO_INTRO_BOOTSTRAP } from "@/lib/hero-intro";
import { typographic } from "@/lib/typography";

// Focus keeps the subject inside the crops, down to a phone screen. hoverIndex points into unit.photos,
// so the second photo always belongs to the same gîte.
const UNIT_CARD_PHOTOS: Record<UnitSlug, { focus: string; hoverIndex: number; hoverFocus: string }> = {
  sapotille: { focus: "42% 50%", hoverIndex: 4, hoverFocus: "32% 50%" },
  maracudja: { focus: "62% 50%", hoverIndex: 2, hoverFocus: "45% 50%" },
  carambole: { focus: "72% 50%", hoverIndex: 1, hoverFocus: "60% 50%" },
};
const BALCONY_PHOTO = "/images/chambre-balcon.webp";
const HOST_PHOTO = "/images/gallery/2026-10-31-24.jpg";
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  // Two views from the same sand: towards the sea, then back to the house, visible at the end of its path.
  const lagoonPhotos = [
    { src: "/images/gallery/2026-10-31-9.jpg", alt: dict.home.lagoonBeachAlt, caption: dict.home.lagoonBeach, focus: "60% 50%" },
    { src: "/images/gallery/2026-10-31-8.jpg", alt: dict.home.lagoonFoodAlt, caption: dict.home.lagoonFood, focus: "62% 50%" },
  ];

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: HERO_INTRO_BOOTSTRAP }} />
      <HeroIntro />
      <ScrollReveal />
      <Nightfall />
      <SmoothScroll />

      <Journey locale={locale} label={dict.home.journeyLabel}>
        <div className="hero relative flex items-end justify-center overflow-hidden">
          <div className="hero-media absolute inset-0">
            <Image
              src="/images/hero/plage.jpg"
              alt=""
              fill
              preload
              quality={60}
              sizes="max(100vw, 150vh)"
              className="object-cover object-[50%_60%]"
            />
          </div>

          <div className="hero-copy relative flex w-full flex-col items-center gap-6 px-[var(--page-margin)] pb-12 sm:pb-16">
            <p className="label">{dict.hero.place}</p>
            <h1 className="hero-title">{typographic(dict.hero.title)}</h1>
            <Link href={`/${locale}/contact`} className="hero-book btn btn-primary">
              <RollingLabel text={dict.nav.book} />
            </Link>
          </div>
        </div>
      </Journey>

      <Manifesto text={dict.home.manifesto} />

      <BeachParallax src={BALCONY_PHOTO} alt={dict.home.beachPhotoAlt} />

      <section id="gites" className="beach-cover relative bg-background pt-20 sm:pt-28">
        <ScrollWords text={dict.home.unitsTitle} className="section-title px-[var(--page-margin)] text-center text-persienne" />
        <div className="units-grid mt-12 grid md:grid-cols-2">
          {units.map((unit, index) => (
            <UnitCard
              key={unit.slug}
              unit={unit}
              locale={locale}
              dict={dict}
              layout={index < 2 ? "portrait" : "landscape"}
              photoFocus={UNIT_CARD_PHOTOS[unit.slug].focus}
              hoverPhoto={unit.photos[UNIT_CARD_PHOTOS[unit.slug].hoverIndex]}
              hoverPhotoFocus={UNIT_CARD_PHOTOS[unit.slug].hoverFocus}
            />
          ))}
        </div>
      </section>

      <Sunrise title={typographic(dict.home.sunriseTitle)} alt={typographic(dict.home.sunrisePhotoAlt)} />

      <section className="lagoon pt-20 sm:pt-28">
        <h2 data-reveal className="section-title px-[var(--page-margin)] text-persienne">
          {dict.home.lagoonTitle}
        </h2>
        <div className="mt-12 grid gap-y-10 md:grid-cols-2">
          {lagoonPhotos.map(({ src, alt, caption, focus }) => (
            <figure key={src}>
              <div className="relative aspect-[4/5]">
                <Image
                  src={src}
                  alt={typographic(alt)}
                  fill
                  sizes="(min-width: 768px) 95vw, 190vw"
                  style={{ objectPosition: focus }}
                  className="object-cover"
                />
              </div>
              <figcaption className="px-[var(--page-margin)] pt-5">{caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="host evening grid min-h-svh gap-10 px-[var(--page-margin)] py-20 sm:py-28 lg:grid-cols-2 lg:gap-x-3">
        <div data-reveal className="host-text flex flex-col justify-between gap-10 lg:pr-12">
          <div className="max-w-xl">
            <h2 className="section-title text-persienne">{dict.home.hostTitle}</h2>
            <p className="mt-5">{dict.home.hostText}</p>
            <p className="mt-5">{typographic(dict.home.hostUnits)}</p>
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
            className="object-cover object-[40%_50%]"
          />
        </div>
      </section>

      <section className="reviews evening flex min-h-[70svh] flex-col px-[var(--page-margin)] py-20 sm:py-28">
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

      <section className="distances evening pt-20 sm:pt-28">
        <Image
          src="/images/aube/chaussures.jpg"
          alt={typographic(dict.distances.photoAlt)}
          width={1600}
          height={1200}
          sizes="(min-width: 768px) 100vw, 170vw"
          className="distance-photo w-full"
        />
        <div className="distances-title px-[var(--page-margin)] pt-28">
          <h2 data-reveal className="section-title text-persienne">
            {dict.distances.title}
          </h2>
        </div>
        <IslandMap locale={locale} text={dict.map} labels={dict.distances} />
      </section>

      <section className="night evening flex min-h-svh flex-col items-center justify-center gap-12 px-[var(--page-margin)] py-20 text-center sm:py-28">
        <p className="max-w-xl">{typographic(dict.home.nightIntro)}</p>
        <ScrollWords text={typographic(dict.home.nightTitle)} className="section-title max-w-[48rem]" />
      </section>
    </>
  );
}
