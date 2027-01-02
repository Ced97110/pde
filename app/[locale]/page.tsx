import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/content/dictionaries";
import { units, type UnitSlug } from "@/content/units";
import { reviews } from "@/content/reviews";
import { policies } from "@/content/pricing";
import { HeroBooking } from "@/components/HeroBooking";
import { HeroIntro } from "@/components/HeroIntro";
import { BeachParallax } from "@/components/BeachParallax";
import { IslandMap } from "@/components/IslandMap";
import { Nightfall } from "@/components/Nightfall";
import { ReviewCard } from "@/components/ReviewCard";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ScrollWords } from "@/components/ScrollWords";
import { SmoothScroll } from "@/components/SmoothScroll";
import { UnitCard } from "@/components/UnitCard";
import { Walk } from "@/components/Walk";
import { HERO_INTRO_BOOTSTRAP, HERO_PHOTO_FADE } from "@/lib/hero-intro";
import { typographic } from "@/lib/typography";
import { metadataOf } from "@/lib/seo";

// Focus keeps the subject inside the crops, down to a phone screen. hoverIndex points into unit.photos,
// so the second photo always belongs to the same gîte.
// `photo` replaces the first photo of the gîte on its card: Carambole's is the same picture cut below the air conditioner.
const UNIT_CARD_PHOTOS: Record<UnitSlug, { focus: string; hoverIndex: number; hoverFocus: string; photo?: string }> = {
  sapotille: { focus: "42% 50%", hoverIndex: 4, hoverFocus: "32% 50%" },
  maracudja: { focus: "62% 50%", hoverIndex: 2, hoverFocus: "45% 50%" },
  carambole: { focus: "44% 50%", hoverIndex: 1, hoverFocus: "60% 50%", photo: "/images/cards/carambole.jpg" },
};
const BALCONY_PHOTO = "/images/chambre-balcon.webp";
const HOST_PHOTO = "/images/gallery/2026-10-31-24.jpg";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? metadataOf("home", locale) : {};
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: HERO_INTRO_BOOTSTRAP }} />
      <HeroIntro />
      <ScrollReveal />
      <Nightfall />
      <SmoothScroll />

      <section className="hero relative flex items-end justify-center overflow-hidden">
        <div className="hero-media absolute inset-0" suppressHydrationWarning>
          <Image
            src="/images/hero/cocotier-seul-ciel.jpg"
            alt=""
            fill
            preload
            fetchPriority="high"
            quality={60}
            sizes="max(100vw, 150vh)"
            className="object-cover"
          />
          <script dangerouslySetInnerHTML={{ __html: HERO_PHOTO_FADE }} />
        </div>

        <div className="hero-copy flex w-full flex-col items-center gap-6 px-[var(--page-margin)] pb-12 sm:pb-16">
          <div className="hero-words">
            <p className="label leading-normal!">{dict.hero.name}</p>
            <h1 className="hero-title mt-3">{typographic(dict.hero.title)}</h1>
            {/* Seven screens of story stand before the apartments: the visitor is told so, and chooses. */}
            <nav className="hero-choice" aria-label={dict.hero.choice}>
              <a href="#plage">
                <span className="hero-choice-name">
                  {dict.hero.story} <span aria-hidden="true">↓</span>
                </span>
                <span className="hero-choice-note">{dict.hero.storyNote}</span>
              </a>
              <a href="#gites">
                <span className="hero-choice-name">
                  {dict.hero.seeUnits} <span aria-hidden="true">→</span>
                </span>
                <span className="hero-choice-note">{dict.hero.seeUnitsNote}</span>
              </a>
            </nav>
          </div>
          <HeroBooking locale={locale} label={dict.nav.book} text={dict.booking} />
          {/* Shown all along the story, never before nor after: the way out is always one click away. */}
          <a href="#gites" className="story-skip">
            {dict.hero.skipStory} <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      <section id="plage" className="beach-intro walk">
        <Walk locale={locale}>
          <div className="max-w-xl">
            <h2 className="section-title">{typographic(dict.home.walkTitle)}</h2>
            <p className="mt-5">{typographic(dict.home.walkText)}</p>
          </div>
        </Walk>
      </section>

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
              photo={UNIT_CARD_PHOTOS[unit.slug].photo}
              photoFocus={UNIT_CARD_PHOTOS[unit.slug].focus}
              hoverPhoto={unit.photos[UNIT_CARD_PHOTOS[unit.slug].hoverIndex]}
              hoverPhotoFocus={UNIT_CARD_PHOTOS[unit.slug].hoverFocus}
            />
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

      <section className="reviews evening flex flex-col px-[var(--page-margin)] py-16 sm:py-20">
        <h2 data-reveal className="section-title text-right text-persienne">
          {typographic(dict.home.reviewsTitle)}
        </h2>
        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-x-3">
          {reviews.slice(0, 2).map((review, index) => (
            <div data-reveal key={review.author} className={index === 1 ? "lg:mt-12" : undefined}>
              <ReviewCard review={review} locale={locale} dict={dict} />
            </div>
          ))}
        </div>
        <Link href={`/${locale}/avis`} className="mt-10 self-end py-0.5 text-accent underline underline-offset-4">
          {dict.home.reviewsCta}
        </Link>
      </section>

      <section className="distances evening pt-20 sm:pt-28">
        <div className="distances-title px-[var(--page-margin)]">
          <h2 data-reveal className="section-title text-persienne">
            {dict.distances.title}
          </h2>
        </div>
        <IslandMap locale={locale} text={dict.map} labels={dict.distances} />
      </section>

      <section className="night evening flex min-h-svh flex-col items-center justify-center gap-12 px-[var(--page-margin)] py-20 text-center sm:py-28">
        <ScrollWords text={typographic(dict.home.nightTitle)} className="section-title max-w-[48rem]" />
      </section>
    </>
  );
}
