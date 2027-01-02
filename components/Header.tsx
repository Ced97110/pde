import Image from "next/image";
import Link from "next/link";
import { units } from "@/content/units";
import { business } from "@/content/business";
import type { Dictionary, Locale } from "@/content/dictionaries";
import { siteLinks } from "@/lib/siteLinks";
import { unitFacts } from "@/lib/unitFacts";
import { HeaderBook } from "./HeaderBook";
import { HeaderScroll } from "./HeaderScroll";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { SiteMenu, type MenuEntry } from "./SiteMenu";

interface HeaderProps {
  locale: Locale;
  dict: Dictionary;
}

export function Header({ locale, dict }: HeaderProps) {
  const base = `/${locale}`;
  // One column per apartment.
  const entries: MenuEntry[] = units.map((unit) => ({
    title: unit.name,
    subtitle: unitFacts(unit, dict),
    href: `${base}/gites/${unit.slug}`,
    photo: unit.photos[0],
  }));

  return (
    <header className="site-header">
      <HeaderScroll />
      <div className="site-header-bar grid grid-cols-[1fr_auto_1fr] items-center gap-4 px-[var(--page-margin)]">
        <div className="header-side">
          <LocaleSwitcher locale={locale} label={dict.nav.language} />
        </div>

        <Link href={base} aria-label={business.name}>
          <Image src="/brand/logo-eaux-bleues.svg" alt="" width={96} height={96} className="header-logo" priority />
        </Link>

        <div className="flex justify-end">
          <HeaderBook locale={locale} label={dict.nav.book} />
          <SiteMenu
            entries={entries}
            links={siteLinks(locale, dict)}
            book={{ label: dict.nav.book, href: `${base}/reservation` }}
            phone={{ label: business.contact.phoneDisplay, href: `tel:${business.contact.phone.replace(/\s/g, "")}` }}
            address={`${business.address.street}, ${business.address.city}`}
            labels={{ menu: dict.nav.menu, close: dict.nav.close }}
          />
        </div>
      </div>
    </header>
  );
}
