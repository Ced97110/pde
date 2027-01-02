import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { defaultLocale } from "@/content/dictionaries";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    // Permanent, so that search engines keep one address for the home page.
    const url = request.nextUrl.clone();
    url.pathname = `/${defaultLocale}`;
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/",
};
