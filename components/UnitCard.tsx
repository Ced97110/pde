import Image from "next/image";
import Link from "next/link";
import type { Unit } from "@/content/units";
import { lowestWeeklyRate } from "@/content/pricing";
import { CueArrow } from "./CueArrow";
import type { Dictionary, Locale } from "@/content/dictionaries";

interface UnitCardProps {
  unit: Unit;
  locale: Locale;
  dict: Dictionary;
}

export function UnitCard({ unit, locale, dict }: UnitCardProps) {
  return (
    <Link href={`/${locale}/gites/${unit.slug}`} className="unit-card group block">
      <div className="unit-card-frame relative aspect-[3/2] overflow-hidden">
        <Image
          src={unit.photos[0]}
          alt={`${unit.name} — ${unit.floor[locale]}`}
          fill
          sizes="(min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="text-persienne">{unit.name}</h3>
          <p className="text-sm tabular-nums text-accent">
            {dict.units.from} {lowestWeeklyRate(unit.slug)} € {dict.pricing.perWeekShort}
          </p>
        </div>
        <p className="mt-1 text-muted">
          {unit.surfaceAreaM2} {dict.units.surface} · {unit.capacity} {dict.units.capacity} ·{" "}
          {unit.seaView ? dict.units.seaView : dict.units.noSeaView}
        </p>
        <CueArrow className="unit-card-cue mt-3 text-persienne" />
      </div>
    </Link>
  );
}
