import { TZDate } from "@date-fns/tz";
import { format } from "date-fns";
import { ms } from "date-fns/locale/ms";
import type { Locale } from "@/i18n/locale";

export const TZ = "Asia/Kuala_Lumpur";

/**
 * Formats in Malaysia time regardless of the server's or browser's zone, with
 * Malay month and day names for BM ("4 Disember 2026"; BM doesn't use "4th").
 */
export function fmtDate(d: Date | string, pattern = "do MMMM yyyy", locale: Locale = "en"): string {
  const date = new TZDate(new Date(d).getTime(), TZ);
  return locale === "ms" ? format(date, pattern.replace(/\bdo\b/, "d"), { locale: ms }) : format(date, pattern);
}

export const fmtDateShort = (d: Date | string, locale: Locale = "en") => fmtDate(d, "d MMM yyyy", locale);
export const fmtDateTime = (d: Date | string, locale: Locale = "en") => fmtDate(d, "d MMM yyyy, h:mm a", locale);

export { formatCny, formatMyr } from "@/domain/money";

export function fmtDays(min: number | null, max: number | null, locale: Locale = "en"): string | null {
  if (min === null || max === null) return null;
  const days = locale === "ms" ? "hari" : "days";
  return min === max ? `~${min} ${days}` : `${min}–${max} ${days}`;
}

export function orderNo(id: number): string {
  return `#${id}`;
}
