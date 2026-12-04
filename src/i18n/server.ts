import { cookies } from "next/headers";
import { lang } from "next/root-params";
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, translator, type Locale, type T } from "./locale";

/** The page's language, in any Server Component under app/[lang]. */
export async function getLocale(): Promise<Locale> {
  const l = await lang();
  return isLocale(l) ? l : DEFAULT_LOCALE;
}

export async function getT(): Promise<T> {
  return translator(await getLocale());
}

/**
 * For Server Actions and Route Handlers, which can't read root params. The
 * proxy sets the cookie on every page visit, so it matches the page.
 */
export async function getRequestLocale(): Promise<Locale> {
  const c = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(c) ? c : DEFAULT_LOCALE;
}

export async function getRequestT(): Promise<T> {
  return translator(await getRequestLocale());
}
