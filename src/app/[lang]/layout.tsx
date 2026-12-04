import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Cursor } from "@/components/motion/Cursor";
import { Scrollbar } from "@/components/motion/Scrollbar";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { MobileTabBarForUser } from "@/components/site/MobileTabBarForUser";
import { THEME_SCRIPT } from "@/components/site/theme";
import { LocaleProvider } from "@/i18n/client";
import { HTML_LANG, LOCALES } from "@/i18n/locale";
import { getLocale, getT } from "@/i18n/server";
import { ASSET_ORIGIN } from "@/lib/asset";
import { cn } from "@/lib/utils";
import { sans, serif } from "../fonts";
import "locomotive-scroll/locomotive-scroll.css";
import "../globals.css";
import "./day.css";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: {
      default: t("HaloHaul — your personal buyer across China's platforms", "HaloHaul — pembeli peribadi anda di platform China"),
      template: "%s · HaloHaul",
    },
    description: t(
      "Send a link or a photo. We verify the seller, buy it, consolidate shipping and hand it over on campus — every fee shown before you pay.",
      "Hantar pautan atau gambar. Kami semak penjual, belikan barang, gabungkan penghantaran dan serahkan di kampus — semua caj ditunjuk sebelum anda bayar.",
    ),
    applicationName: "HaloHaul",
    // Added to a home screen, it opens full-screen like an app.
    appleWebApp: { capable: true, title: "HaloHaul", statusBarStyle: "black-translucent" },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  // Night mode's; <ThemeToggle> swaps it for day mode.
  themeColor: "#000000",
  // Lets the page run under the notch / home indicator; layout pads with
  // env(safe-area-inset-*) where it matters (header, tab bar, sticky bars).
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await getLocale();
  return (
    // The theme script sets data-theme before the first paint, so React mustn't
    // undo it while hydrating.
    <html lang={HTML_LANG[locale]} data-theme="dark" suppressHydrationWarning className={cn("h-full antialiased", sans.variable, serif.variable)}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <link rel="preconnect" href={ASSET_ORIGIN} />
        <LocaleProvider locale={locale}>
          <SmoothScroll />
          {children}
          <Suspense fallback={null}>
            <MobileTabBarForUser />
          </Suspense>
          <Scrollbar />
          <Cursor />
        </LocaleProvider>
      </body>
    </html>
  );
}
