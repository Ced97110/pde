"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { submitReservation, type ReservationState } from "@/app/[locale]/reservation/actions";
import { business } from "@/content/business";
import type { Dictionary, Locale } from "@/content/dictionaries";
import { policies } from "@/content/pricing";
import { getUnitBySlug, units, type Unit, type UnitSlug } from "@/content/units";
import { capacityOf, quoteStay, quoteUnit, stayQuery, type IsoDay, type Stay, type StayQuote } from "@/lib/stay";
import { euros, fill, formatDay, plural, SHORT_DAY } from "@/lib/stay-format";
import { StayPicker, type BookingText } from "./StayPicker";

interface ReservationProps {
  locale: Locale;
  today: IsoDay;
  stay: Stay | null;
  // The apartment the guest came from, if any.
  preferred?: UnitSlug;
  text: BookingText;
  unitText: Dictionary["units"];
  rules: string[];
}

const initialState: ReservationState = { status: "idle" };
const inputClass = "border border-line bg-surface px-3 py-2.5 text-foreground outline-none focus:border-accent";

export function Reservation({ locale, today, stay, preferred, text, unitText, rules }: ReservationProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [chosen, setChosen] = useState<UnitSlug[]>(preferred ? [preferred] : []);
  const [step, setStep] = useState<"units" | "details">("units");
  const stepRef = useRef<HTMLDivElement>(null);

  const search = (next: Stay) => {
    setIsEditing(false);
    setStep("units");
    router.push(`/${locale}/reservation?${stayQuery(next)}${preferred ? `&unit=${preferred}` : ""}`, { scroll: false });
  };

  const picker = (
    <div className="stay-sheet">
      <StayPicker key={stay ? stayQuery(stay) : "none"} locale={locale} text={text} today={today} stay={stay} onSubmit={search} />
    </div>
  );
  if (!stay) {
    const phone = business.contact.phoneDisplay;
    return (
      <div className="grid items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,46.5rem)_1fr]">
        {picker}
        <aside className="stay-notes border-t border-line pt-5">
          {preferred && <h2 className="title-type mb-4 text-persienne">{getUnitBySlug(preferred)?.name}</h2>}
          <p>{text.formIntro}</p>
          <ul className="mt-4 space-y-1">
            {rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
          <p className="mt-4">
            {text.question}{" "}
            <a href={`tel:${business.contact.phone.replace(/\s/g, "")}`} className="whitespace-nowrap underline underline-offset-4">
              {phone}
            </a>
          </p>
        </aside>
      </div>
    );
  }

  const goTo = (next: "units" | "details") => {
    // Drawn first, and reached at once: a smooth scroll would aim at the place the step had before the page changed height.
    flushSync(() => setStep(next));
    stepRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    stepRef.current?.querySelector("h2")?.focus({ preventScroll: true });
  };

  const guests = stay.adults + stay.children;
  const quote = quoteStay(stay, chosen);
  const missing = Math.max(0, guests - capacityOf(chosen));
  const canContinue = chosen.length > 0 && missing === 0;
  const toggle = (slug: UnitSlug) =>
    setChosen((current) => (current.includes(slug) ? current.filter((entry) => entry !== slug) : [...current, slug]));
  // The apartment the guest came from comes first, then those that take the whole party, then the lowest price.
  const offers = units
    .map((unit) => ({ unit, price: quoteUnit(unit.slug, stay.arrival, stay.departure).price }))
    .sort(
      (a, b) =>
        Number(b.unit.slug === preferred) - Number(a.unit.slug === preferred) ||
        Number(b.unit.capacity >= guests) - Number(a.unit.capacity >= guests) ||
        a.price - b.price,
    )
    .map(({ unit }) => unit);
  const needsSeveral = units.every((unit) => unit.capacity < guests);

  return (
    <>
      <div className="stay-bar">
        <dl>
          <StayFact label={text.arrival} value={formatDay(stay.arrival, locale, SHORT_DAY)} />
          <StayFact label={text.departure} value={`${formatDay(stay.departure, locale, SHORT_DAY)} · ${plural(text.nightCount, quote.nights)}`} />
          <StayFact
            label={text.guests}
            value={[plural(text.adultCount, stay.adults), ...(stay.children ? [plural(text.childCount, stay.children)] : [])].join(", ")}
          />
        </dl>
        <button type="button" className="btn btn-primary" aria-expanded={isEditing} onClick={() => setIsEditing(!isEditing)}>
          {isEditing ? text.close : text.edit}
        </button>
      </div>
      {isEditing && picker}

      <div ref={stepRef} className="mt-16 grid items-start gap-x-12 gap-y-16 lg:grid-cols-[1fr_20rem]">
        {step === "units" ? (
          <section>
            <h2 tabIndex={-1} className="text-persienne outline-none">{text.unitsTitle}</h2>
            {needsSeveral && <p className="mt-5">{fill(text.severalUnits, { n: guests })}</p>}
            <ul className="mt-5">
              {offers.map((unit) => (
                <Offer key={unit.slug} unit={unit} stay={stay} locale={locale} text={text} unitText={unitText} isChosen={chosen.includes(unit.slug)} onToggle={() => toggle(unit.slug)} />
              ))}
            </ul>
          </section>
        ) : (
          <Details stay={stay} chosen={chosen} text={text} onBack={() => goTo("units")} />
        )}

        <aside id="summary" className="border border-line p-5 lg:sticky lg:top-24">
          <h2 className="title-type text-persienne">{text.summaryTitle}</h2>
          <Summary quote={quote} locale={locale} text={text} />
          {chosen.length > 0 && missing > 0 && <p className="mt-4 font-medium" role="status">{plural(text.stillToHouse, missing)}</p>}
          {step === "units" && (
            <button type="button" className="btn btn-primary mt-5 w-full" disabled={!canContinue} onClick={() => goTo("details")}>
              {text.continue}
            </button>
          )}
        </aside>
      </div>

      {step === "units" && canContinue && (
        <div className="mobile-booking-bar fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3 lg:hidden">
          <p className="tabular-nums">
            {text.total} : <span className="font-medium">{euros(quote.total, locale)}</span>
          </p>
          <button type="button" className="btn btn-primary" onClick={() => goTo("details")}>
            {text.continue}
          </button>
        </div>
      )}
    </>
  );
}

function StayFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd className="mt-2">{value}</dd>
    </div>
  );
}

interface OfferProps {
  unit: Unit;
  stay: Stay;
  locale: Locale;
  text: BookingText;
  unitText: Dictionary["units"];
  isChosen: boolean;
  onToggle: () => void;
}

function Offer({ unit, stay, locale, text, unitText, isChosen, onToggle }: OfferProps) {
  const quote = quoteStay(stay, [unit.slug]);
  const [{ price, discountPercent, surcharge }] = quote.units;
  // What sets this apartment apart from the two others.
  const features = [
    unit.floor[locale],
    ...(unit.terraceAreaM2 ? [`${unitText.terraceLabel} ${unit.terraceAreaM2} ${unitText.surface}`] : []),
    ...(unit.wheelchairAccessible ? [unitText.wheelchair] : []),
  ];

  return (
    <li className="stay-offer" data-chosen={isChosen || undefined}>
      <div className="relative aspect-[3/2] overflow-hidden">
        <Image src={unit.photos[0]} alt={`${unit.name} — ${unit.floor[locale]}`} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 40vw, 100vw" className="object-cover" />
      </div>
      <div>
        <h3 className="text-persienne">{unit.name}</h3>
        <p className="mt-1 text-muted">
          {unit.surfaceAreaM2} {unitText.surface} · {fill(text.upTo, { n: unit.capacity })} · {unit.seaView ? unitText.seaView : unitText.noSeaView}
        </p>
        <p className="mt-3">{unit.sleeping[locale]}</p>
        <p className="mt-3 text-muted">{features.join(" · ")}</p>
        <Link href={`/${locale}/gites/${unit.slug}`} className="mt-3 inline-block py-0.5 underline underline-offset-4">
          {text.details}
        </Link>
      </div>
      <div className="stay-rate">
        <ul>
          {/* The wifi and the first breakfast. */}
          {policies.includedServices[locale].slice(3, 5).map((service) => (
            <li key={service}>{service}</li>
          ))}
          {discountPercent > 0 && <li>{fill(text.discountLine, { percent: discountPercent })}</li>}
          {surcharge > 0 && <li>{fill(text.surchargeLine, { price: euros(surcharge, locale) })}</li>}
        </ul>
        <p className="tabular-nums">
          <span className="title-type text-persienne">{euros(price, locale)}</span> {fill(text.priceFor, { nights: plural(text.nightCount, quote.nights) })}
          {quote.nights > 1 && <span className="block text-muted">{fill(text.perNight, { price: euros(Math.round(price / quote.nights), locale) })}</span>}
        </p>
        <button type="button" className="btn btn-primary" aria-pressed={isChosen} aria-label={`${isChosen ? text.remove : text.select} ${unit.name}`} onClick={onToggle}>
          {isChosen ? text.remove : text.select}
        </button>
      </div>
    </li>
  );
}

function Summary({ quote, locale, text }: { quote: StayQuote; locale: Locale; text: BookingText }) {
  if (quote.units.length === 0) return <p className="mt-4">{text.emptySummary}</p>;
  const rows: Array<[string, number]> = [
    ...quote.units.map(({ slug, price }): [string, number] => [getUnitBySlug(slug)?.name ?? slug, price]),
    [text.cleaning, quote.cleaning],
    [text.touristTax, quote.touristTax],
  ];
  return (
    <>
      <dl className="stay-sum mt-4 tabular-nums">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{euros(value, locale)}</dd>
          </div>
        ))}
        <div className="font-medium">
          <dt>{text.total}</dt>
          <dd>{euros(quote.total, locale)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-muted">{fill(text.deposit, { price: euros(quote.deposit, locale) })}</p>
    </>
  );
}

interface DetailsProps {
  stay: Stay;
  chosen: UnitSlug[];
  text: BookingText;
  onBack: () => void;
}

function Details({ stay, chosen, text, onBack }: DetailsProps) {
  const [state, formAction, isPending] = useActionState(submitReservation, initialState);
  const successRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state.status === "success") successRef.current?.focus();
  }, [state]);

  // Dispatched by hand, so a failed send keeps what the guest typed.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  if (state.status === "success") {
    return (
      <section>
        <h2 className="text-persienne">{text.formTitle}</h2>
        <p ref={successRef} tabIndex={-1} role="status" className="mt-5 bg-persienne/10 px-4 py-3 text-persienne outline-none">
          {text.success}
        </p>
      </section>
    );
  }

  const fields = [
    { label: text.name, name: "name", type: "text", autoComplete: "name", required: true, minLength: 2, maxLength: 120 },
    { label: text.email, name: "email", type: "email", autoComplete: "email", required: true },
    { label: text.phone, name: "phone", type: "tel", autoComplete: "tel", maxLength: 40 },
  ];

  return (
    <section>
      <button type="button" onClick={onBack} className="py-1 underline underline-offset-4">
        ← {text.backToUnits}
      </button>
      <h2 tabIndex={-1} className="mt-2 text-persienne outline-none">{text.formTitle}</h2>
      <p className="reading mt-5">{text.formIntro}</p>
      <form onSubmit={handleSubmit} className="mt-5 grid max-w-2xl gap-3 sm:grid-cols-2">
        {/* Honeypot field, hidden from real visitors via CSS. */}
        <div className="hidden" aria-hidden="true">
          <input name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        {Object.entries(stay).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        {chosen.map((slug) => (
          <input key={slug} type="hidden" name="units" value={slug} />
        ))}
        {fields.map(({ label, ...input }, index) => (
          <label key={input.name} className={`flex flex-col gap-1 ${index === 0 ? "sm:col-span-2" : ""}`}>
            {label}
            <input {...input} className={inputClass} />
          </label>
        ))}
        <label className="flex flex-col gap-1 sm:col-span-2">
          {text.message}
          <textarea name="message" rows={4} maxLength={2000} className={inputClass} />
        </label>
        <div className="flex flex-col gap-3 sm:col-span-2">
          <button type="submit" disabled={isPending} className="btn btn-primary self-start">
            {isPending ? text.submitting : text.submit}
          </button>
          {state.status === "error" && (
            <p className="bg-accent/10 px-4 py-3 text-accent" role="alert">
              {fill(text.error, { phone: business.contact.phoneDisplay })}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
