import { NextResponse, type NextRequest } from "next/server";
import { isLocale, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, negotiateLocale, type Locale } from "./i18n/locale";

// Serves each site page in the visitor's language without putting it in the
// URL: /pricing is rewritten to /en/pricing or /ms/pricing (app/[lang]). The
// choice lives in the `lang` cookie; a first visit goes by the browser's
// languages. A shared /ms/... link switches the reader to that language.

const remember = (res: NextResponse, locale: Locale) =>
  res.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: LOCALE_COOKIE_MAX_AGE, sameSite: "lax" });

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];

  if (isLocale(first)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(first.length + 1) || "/";
    const res = NextResponse.redirect(url);
    remember(res, first);
    return res;
  }

  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(saved) ? saved : negotiateLocale(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  const res = NextResponse.rewrite(url);
  // Server Actions read the cookie (they can't see the URL segment).
  if (saved !== locale) remember(res, locale);
  // The same URL differs by language: no cache may share it across readers.
  res.headers.append("Vary", "Cookie");
  return res;
}

export const config = {
  // Site pages only: not the admin, API routes, Next's files, or anything with
  // a file extension (icons, the manifest, public/).
  matcher: ["/((?!api(?:/|$)|admin(?:/|$)|_next/|.*\\.).*)"],
};
