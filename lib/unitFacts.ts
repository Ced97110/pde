import type { Dictionary } from "@/content/dictionaries";
import { lowestWeeklyRate } from "@/content/pricing";
import type { Unit } from "@/content/units";

// The one way an apartment is summed up, wherever it is shown: the menu, the home page, the cards.
export function unitFacts(unit: Unit, dict: Dictionary): string {
  const view = unit.seaView ? dict.units.seaView : dict.units.noSeaView;
  return `${unit.surfaceAreaM2} ${dict.units.surface} · ${unit.capacity} ${dict.units.capacity} · ${view}`;
}

export function unitFromPrice(unit: Unit, dict: Dictionary): string {
  return `${dict.units.from} ${lowestWeeklyRate(unit.slug)} € ${dict.pricing.perWeekShort}`;
}
