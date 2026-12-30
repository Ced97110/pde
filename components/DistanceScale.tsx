import type { CSSProperties } from "react";
import { distances } from "@/content/distances";
import type { Dictionary, Locale } from "@/content/dictionaries";
import { typographic } from "@/lib/typography";

interface DistanceScaleProps {
  locale: Locale;
  dict: Dictionary;
}

// From 1024px, one minute from the door is one percent of indent, so the distance shows before it is read.
export function DistanceScale({ locale, dict }: DistanceScaleProps) {
  return (
    <ol className="distance-scale">
      {distances.map(({ minutes, mode, place, text }) => (
        <li key={place.fr} className="border-t border-line py-5 last:border-b">
          <div className="distance-row" style={{ "--minutes": minutes } as CSSProperties}>
            <p>
              <span className="distance-time title-type">{minutes} min</span>
              {mode !== "door" && <span className="block text-muted">{dict.distances[mode]}</span>}
            </p>
            <div>
              <h3 className="distance-place">{typographic(place[locale])}</h3>
              <p>{typographic(text[locale])}</p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
