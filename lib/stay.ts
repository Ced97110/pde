import { policies, weeklyRates, type Season } from "@/content/pricing";
import { units, type UnitSlug } from "@/content/units";

const DAY_MS = 86_400_000;
export const MAX_GUESTS = units.reduce((sum, unit) => sum + unit.capacity, 0);
// The apartments are let by the week only: a stay is a whole number of weeks.
export const WEEK = 7;
export const MAX_NIGHTS = 12 * WEEK;

export function isWholeWeeks(nights: number): boolean {
  return nights >= WEEK && nights <= MAX_NIGHTS && nights % WEEK === 0;
}
// How far ahead the calendar opens.
export const MAX_MONTHS_AHEAD = 18;

// Days are plain "YYYY-MM-DD" texts, counted in UTC: no time zone can move them.
export type IsoDay = string;

export interface Stay {
  arrival: IsoDay;
  departure: IsoDay;
  adults: number;
  children: number;
}

export function toTime(day: IsoDay): number {
  return Date.parse(`${day}T00:00:00Z`);
}

export function addDays(day: IsoDay, count: number): IsoDay {
  return new Date(toTime(day) + count * DAY_MS).toISOString().slice(0, 10);
}

// "YYYY-MM" of the month that comes `count` months later.
export function addMonths(month: string, count: number): string {
  const [year, index] = month.split("-").map(Number);
  return new Date(Date.UTC(year, index - 1 + count, 1)).toISOString().slice(0, 7);
}

// Today where the apartments are, whatever the clock of the visitor or of the server.
export function todayInGuadeloupe(now = new Date()): IsoDay {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "America/Guadeloupe",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((entry) => entry.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function lastBookableDay(today: IsoDay): IsoDay {
  return addDays(`${addMonths(today.slice(0, 7), MAX_MONTHS_AHEAD)}-01`, -1);
}

export function countNights(arrival: IsoDay, departure: IsoDay): number {
  return Math.round((toTime(departure) - toTime(arrival)) / DAY_MS);
}

function isRealDay(value: unknown): value is IsoDay {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(toTime(value)) && addDays(value, 0) === value;
}

function readCount(value: unknown): number | null {
  return typeof value === "string" && /^\d{1,2}$/.test(value) ? Number(value) : null;
}

// Reads the stay from an address or a form; anything impossible gives null.
export function parseStay(source: Record<string, unknown>, today: IsoDay): Stay | null {
  const { arrival, departure } = source;
  const adults = readCount(source.adults);
  const children = readCount(source.children ?? "0");
  if (!isRealDay(arrival) || !isRealDay(departure) || adults === null || children === null) return null;
  const nights = countNights(arrival, departure);
  if (arrival < today || departure > lastBookableDay(today) || !isWholeWeeks(nights)) return null;
  if (adults < 1 || adults + children > MAX_GUESTS) return null;
  return { arrival, departure, adults, children };
}

export function stayQuery({ arrival, departure, adults, children }: Stay): string {
  return new URLSearchParams({ arrival, departure, adults: String(adults), children: String(children) }).toString();
}

// The seasons of content/pricing.ts: November to April, May to August, September and October.
export function seasonOf(day: IsoDay): Season["key"] {
  const month = Number(day.slice(5, 7));
  if (month >= 11 || month <= 4) return "high";
  return month <= 8 ? "mid" : "low";
}

export interface UnitQuote {
  slug: UnitSlug;
  // The stay before the discount, in whole euros.
  base: number;
  discountPercent: number;
  discount: number;
  price: number;
}

// Each night costs a seventh of the week of its own season, so a stay across two seasons pays each at its rate.
export function quoteUnit(slug: UnitSlug, arrival: IsoDay, departure: IsoDay): UnitQuote {
  const rate = weeklyRates.find((entry) => entry.unitSlug === slug);
  if (!rate) throw new Error(`No weekly rate for ${slug}`);
  const nights = countNights(arrival, departure);
  let weekly = 0;
  for (let night = 0; night < nights; night += 1) weekly += rate[seasonOf(addDays(arrival, night))];
  const base = Math.round(weekly / WEEK);

  const discountPercent = policies.longStayDiscounts.reduce(
    (best, { weeks, discountPercent: percent }) => (nights >= weeks * WEEK ? Math.max(best, percent) : best),
    0,
  );
  const discount = Math.round((base * discountPercent) / 100);
  return { slug, base, discountPercent, discount, price: base - discount };
}

export interface StayQuote {
  nights: number;
  units: UnitQuote[];
  cleaning: number;
  touristTax: number;
  total: number;
  deposit: number;
}

const toCents = (value: number) => Math.round(value * 100) / 100;

export function quoteStay(stay: Stay, slugs: readonly UnitSlug[]): StayQuote {
  const nights = countNights(stay.arrival, stay.departure);
  const quotes = slugs.map((slug) => quoteUnit(slug, stay.arrival, stay.departure));
  const cleaning = policies.cleaningFeeEur * slugs.length;
  const touristTax = slugs.length ? toCents(policies.touristTaxPerAdultPerNightEur * stay.adults * nights) : 0;
  const total = toCents(quotes.reduce((sum, quote) => sum + quote.price, 0) + cleaning + touristTax);
  return { nights, units: quotes, cleaning, touristTax, total, deposit: toCents((total * policies.depositPercent) / 100) };
}

export function capacityOf(slugs: readonly UnitSlug[]): number {
  return units.reduce((sum, unit) => (slugs.includes(unit.slug) ? sum + unit.capacity : sum), 0);
}
