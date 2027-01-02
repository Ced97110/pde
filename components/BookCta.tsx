import Link from "next/link";
import { business } from "@/content/business";
import type { Dictionary, Locale } from "@/content/dictionaries";

interface BookCtaProps {
  locale: Locale;
  dict: Dictionary;
}

// The way on, at the foot of a page that only shows: the booking, or Marie-Claude on the phone.
export function BookCta({ locale, dict }: BookCtaProps) {
  return (
    <div className="book-cta mt-16 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-5">
      <Link href={`/${locale}/reservation`} className="btn btn-primary">
        {dict.nav.book}
      </Link>
      <a href={`tel:${business.contact.phone.replace(/\s/g, "")}`} className="py-0.5 underline underline-offset-4">
        {business.contact.phoneDisplay}
      </a>
    </div>
  );
}
