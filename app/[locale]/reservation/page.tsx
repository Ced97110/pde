import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Reservation } from "@/components/Reservation";
import { business } from "@/content/business";
import { getDictionary, isLocale } from "@/content/dictionaries";
import type { Locale } from "@/content/dictionaries";
import { getUnitBySlug } from "@/content/units";
import { parseStay, todayInGuadeloupe } from "@/lib/stay";

export async function generateMetadata({ params }: PageProps<"/[locale]/reservation">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: `${getDictionary(locale).booking.title} — ${business.name}` };
}

export default async function ReservationPage({ params, searchParams }: PageProps<"/[locale]/reservation">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <div className="page">
      <h1 className="text-persienne">{getDictionary(locale).booking.title}</h1>
      <div className="mt-5 min-h-svh">
        <Suspense>
          <RequestedStay locale={locale} searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

interface RequestedStayProps {
  locale: Locale;
  searchParams: PageProps<"/[locale]/reservation">["searchParams"];
}

async function RequestedStay({ locale, searchParams }: RequestedStayProps) {
  const query = await searchParams;
  // The day is read at the visit, never while the page is prepared ahead.
  await connection();
  const today = todayInGuadeloupe();
  const dict = getDictionary(locale);
  // Coming from the page of an apartment, that apartment is already chosen.
  const preferred = typeof query.unit === "string" ? getUnitBySlug(query.unit)?.slug : undefined;
  return (
    <Reservation
      locale={locale}
      today={today}
      stay={parseStay(query, today)}
      preferred={preferred}
      text={dict.booking}
      unitText={dict.units}
      rules={[dict.pricing.minStay, dict.pricing.deposit]}
    />
  );
}
