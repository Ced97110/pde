"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/content/dictionaries";

interface HeaderBookProps {
  locale: Locale;
  label: string;
}

// The booking, in the header of the inner pages. The home page has its own button, and the reservation needs none.
export function HeaderBook({ locale, label }: HeaderBookProps) {
  const pathname = usePathname();
  const base = `/${locale}`;
  if (pathname === base || pathname.startsWith(`${base}/reservation`)) return null;
  // From the page of an apartment, that apartment is already chosen.
  const unit = pathname.match(/\/gites\/([^/]+)/)?.[1];

  return (
    <Link href={`${base}/reservation${unit ? `?unit=${unit}` : ""}`} className="header-book btn btn-primary">
      {label}
    </Link>
  );
}
