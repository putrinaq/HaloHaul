"use client";

import { Languages, Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import { switchLocale, useLocale, useT } from "@/i18n/client";
import { LOCALE_NAMES, LOCALES } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { THEME_COLOR, THEME_KEY, type Theme } from "./theme";

function currentTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

/** The mode in use; null while rendering on the server, which can't know it. */
function useTheme(): Theme | null {
  return useSyncExternalStore(
    (onChange) => {
      const obs = new MutationObserver(onChange);
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      return () => obs.disconnect();
    },
    currentTheme,
    () => null,
  );
}

function syncThemeColor(theme: Theme) {
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.setAttribute("content", THEME_COLOR[theme]);
}

function setTheme(theme: Theme) {
  const apply = () => document.documentElement.setAttribute("data-theme", theme);
  // A short cross-fade where the browser supports it (day.css sets its length).
  if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(apply);
  else apply();
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private mode: it lasts for this page only.
  }
  syncThemeColor(theme);
}

/**
 * Sun in night mode, moon in day mode. Both icons are rendered and CSS shows
 * the right one (day.css), so the server's HTML is never wrong.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const t = useT();
  useEffect(() => syncThemeColor(currentTheme()), []);
  return (
    <button
      type="button"
      onClick={() => setTheme(currentTheme() === "light" ? "dark" : "light")}
      className={cn("grid size-11 place-items-center rounded-full transition-[transform,background-color] duration-300 hover:bg-white/10 active:scale-90", className)}
    >
      <Sun className="only-night size-5" aria-hidden />
      <Moon className="only-day size-5" aria-hidden />
      <span className="only-night sr-only">{t("Switch to day mode", "Tukar ke mod siang")}</span>
      <span className="only-day sr-only">{t("Switch to night mode", "Tukar ke mod malam")}</span>
    </button>
  );
}

/** Compact: shows the other language's short name ("BM" / "EN"). */
export function LanguageToggle({ className }: { className?: string }) {
  const locale = useLocale();
  const other = locale === "en" ? "ms" : "en";
  return (
    <button
      type="button"
      lang={other}
      onClick={() => switchLocale(other)}
      title={LOCALE_NAMES[other]}
      aria-label={LOCALE_NAMES[other]}
      className={cn(
        "grid h-11 min-w-11 place-items-center rounded-full px-2 text-sm font-medium tracking-wide transition-[transform,background-color] duration-300 hover:bg-white/10 active:scale-90",
        className,
      )}
    >
      {other === "ms" ? "BM" : "EN"}
    </button>
  );
}

/** Full width, for the phone menu and the footer: both languages and both modes, spelled out. */
export function SitePreferences({ className }: { className?: string }) {
  const t = useT();
  const locale = useLocale();
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <div role="group" aria-label={t("Language", "Bahasa")} className="flex items-center gap-1 rounded-full border border-white/12 p-1">
        <Languages className="mx-1.5 size-4 text-white/50" aria-hidden />
        {LOCALES.map((l) => (
          <button
            key={l}
            type="button"
            lang={l}
            aria-pressed={l === locale}
            onClick={() => l !== locale && switchLocale(l)}
            className="h-9 rounded-full px-3 text-sm text-white/70 transition-colors hover:text-white aria-pressed:bg-white aria-pressed:text-black"
          >
            {l === "en" ? "English" : "BM"}
          </button>
        ))}
      </div>
      <div role="group" aria-label={t("Appearance", "Paparan")} className="flex items-center gap-1 rounded-full border border-white/12 p-1">
        <ModeButton theme="dark" label={t("Night", "Malam")} />
        <ModeButton theme="light" label={t("Day", "Siang")} />
      </div>
    </div>
  );
}

function ModeButton({ theme, label }: { theme: Theme; label: string }) {
  const Icon = theme === "dark" ? Moon : Sun;
  const current = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(theme)}
      aria-pressed={current === null ? undefined : current === theme}
      // The look comes from CSS (day.css), so it's right before hydration too.
      data-mode={theme}
      className="mode-button flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-white/70 transition-colors hover:text-white"
    >
      <Icon className="size-4" aria-hidden />
      {label}
    </button>
  );
}
