import Image from "next/image";
import Link from "next/link";
import type { Unit } from "@/content/units";
import { unitFacts, unitFromPrice } from "@/lib/unitFacts";
import { CueArrow } from "./CueArrow";
import type { Dictionary, Locale } from "@/content/dictionaries";

interface UnitCardProps {
  unit: Unit;
  locale: Locale;
  dict: Dictionary;
  // "choice": the page of the apartments, where the three are compared; "other": the foot of an apartment's page.
  variant?: "choice" | "other";
  // On the first screen of its page: its photo does not wait for the scroll.
  isFirstSeen?: boolean;
  // Another cut of the first photo, when the card needs one.
  photo?: string;
  hoverPhoto?: string;
}

export function UnitCard({ unit, locale, dict, variant = "other", isFirstSeen = false, photo, hoverPhoto }: UnitCardProps) {
  const isChoice = variant === "choice";
  const sizes = isChoice ? "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" : "(min-width: 640px) 50vw, 100vw";

  return (
    <Link href={`/${locale}/gites/${unit.slug}`} className={`unit-card group block ${isChoice ? "unit-choice" : ""}`}>
      <div className="unit-card-frame relative aspect-[3/2] overflow-hidden">
        <Image
          src={photo ?? unit.photos[0]}
          alt={`${unit.name} — ${unit.floor[locale]}`}
          fill
          sizes={sizes}
          loading={isFirstSeen ? "eager" : "lazy"}
          fetchPriority={isFirstSeen ? "high" : undefined}
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
        />
        {hoverPhoto && (
          <div className="unit-card-alt absolute inset-0">
            <Image src={hoverPhoto} alt="" fill sizes={sizes} className="object-cover" />
          </div>
        )}
      </div>
      <div className="unit-card-text mt-4">
        {isChoice ? (
          <>
            {/* The price stands under its own apartment: at the end of the line it would touch the name of the next one. */}
            <h2 className="title-type text-persienne">{unit.name}</h2>
            <p className="mt-1">{unit.floor[locale]}</p>
            <p className="text-muted">{`${unit.surfaceAreaM2} ${dict.units.surface} · ${unit.capacity} ${dict.units.capacity}`}</p>
            <p className="mt-2 font-medium tabular-nums">{unitFromPrice(unit, dict)}</p>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h3 className="text-persienne">{unit.name}</h3>
              <p className="text-sm tabular-nums text-accent">{unitFromPrice(unit, dict)}</p>
            </div>
            <p className="mt-1 text-muted">{unitFacts(unit, dict)}</p>
          </>
        )}
        <div className="text-persienne">
          <CueArrow className="unit-card-cue mt-3" />
        </div>
      </div>
    </Link>
  );
}
