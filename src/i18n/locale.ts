// The site speaks English and Bahasa Melayu. URLs don't carry the language:
// the proxy (src/proxy.ts) picks it from the `lang` cookie, or the browser's
// languages on a first visit, and rewrites to the hidden /[lang] segment.
// Text sits next to its translation in the code: t("Pay now", "Bayar sekarang").

export const LOCALES = ["en", "ms"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "lang";
/** A year; the choice sticks until changed. */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const HTML_LANG: Record<Locale, string> = { en: "en-MY", ms: "ms-MY" };
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", ms: "Bahasa Melayu" };

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALES as readonly string[]).includes(v);
}

/** Picks the English or Malay version: works for strings and JSX alike. */
export type T = <V>(en: V, ms: V) => V;

const pickEn: T = (en) => en;
const pickMs: T = (_en, ms) => ms;
export const translator = (locale: Locale): T => (locale === "ms" ? pickMs : pickEn);

/** The best locale for an Accept-Language header: Malay if it's preferred over English. */
export function negotiateLocale(header: string | null): Locale {
  if (!header) return DEFAULT_LOCALE;
  const ranked = header
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { base: tag.split("-")[0], q: q ? Number(q.slice(2)) || 0 : 1, i };
    })
    .filter((x) => x.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  for (const { base } of ranked) {
    // Indonesian readers get on better with BM than with English.
    if (base === "ms" || base === "id") return "ms";
    if (base === "en") return "en";
  }
  return DEFAULT_LOCALE;
}
