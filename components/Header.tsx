import type { ComponentProps } from "react";
import Image from "next/image";
import Link from "next/link";
import { units } from "@/content/units";
import { business } from "@/content/business";
import type { Dictionary, Locale } from "@/content/dictionaries";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { SiteMenu, type MenuEntry } from "./SiteMenu";

interface HeaderProps {
  locale: Locale;
  dict: Dictionary;
}

// What the full-screen menu shows, shared by the header and by the opening.
export function menuProps(locale: Locale, dict: Dictionary): ComponentProps<typeof SiteMenu> {
  const base = `/${locale}`;
  // One column per apartment.
  const entries: MenuEntry[] = units.map((unit) => ({
    title: unit.name,
    subtitle: `${unit.surfaceAreaM2} ${dict.units.surface} · ${unit.capacity} ${dict.units.capacity}`,
    href: `${base}/gites/${unit.slug}`,
    photo: unit.photos[0],
  }));
  return {
    entries,
    links: [
      { label: dict.nav.beach, href: `${base}#plage` },
      { label: dict.nav.gallery, href: `${base}/galerie` },
      { label: dict.nav.pricing, href: `${base}/tarifs` },
      { label: dict.nav.location, href: `${base}/situation` },
      { label: dict.nav.reviews, href: `${base}/avis` },
      { label: dict.nav.contact, href: `${base}/contact` },
    ],
    book: { label: dict.nav.book, href: `${base}/contact` },
    phone: { label: business.contact.phoneDisplay, href: `tel:${business.contact.phone.replace(/\s/g, "")}` },
    address: `${business.address.street}, ${business.address.city}`,
    labels: { menu: dict.nav.menu, close: dict.nav.close },
  };
}

export function Header({ locale, dict }: HeaderProps) {
  const base = `/${locale}`;
  return (
    <header className="sticky top-0 z-50 h-20 border-b border-line bg-background">
      <div className="grid h-full grid-cols-[1fr_auto_1fr] items-center gap-4 px-[var(--page-margin)]">
        <div className="header-side">
          <LocaleSwitcher locale={locale} label={dict.nav.language} />
        </div>

        <Link href={base} aria-label={business.name}>
          <Image src="/brand/logo-eaux-bleues.svg" alt="" width={64} height={64} className="header-logo" priority />
        </Link>

        <div>
          <SiteMenu {...menuProps(locale, dict)} />
        </div>
      </div>
    </header>
  );
}
