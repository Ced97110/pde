import type { Locale } from "@/content/dictionaries";
import { toTime, type IsoDay } from "@/lib/stay";

export interface Plural {
  one: string;
  other: string;
}

export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole));
}

export function plural(forms: Plural, count: number): string {
  return fill(count === 1 ? forms.one : forms.other, { n: count });
}

// Written by hand: the spaces of Intl differ between the server and some browsers. Same form as the pricing page.
export function euros(value: number, locale: Locale): string {
  const [whole, cents] = value.toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, locale === "fr" ? "\u00a0" : ",");
  const decimals = cents === "00" ? "" : `${locale === "fr" ? "," : "."}${cents}`;
  return `${grouped}${decimals}\u00a0€`;
}

const DATE_LOCALES: Record<Locale, string> = { fr: "fr-FR", en: "en-GB" };

export function formatDay(day: IsoDay, locale: Locale, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(DATE_LOCALES[locale], { timeZone: "UTC", ...options }).format(toTime(day));
}

export const SHORT_DAY: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" };
export const LONG_DAY: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" };
