import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { getT } from "@/i18n/server";
import { SitePreferences } from "./SiteControls";

export async function SiteFooter() {
  const t = await getT();
  const LINKS = [
    { href: "/how-it-works", label: t("How it works", "Cara ia berfungsi") },
    { href: "/pricing", label: t("Pricing", "Harga") },
    { href: "/faq", label: t("FAQ", "Soalan lazim") },
    { href: "/shipping", label: t("Shipping schedule", "Jadual penghantaran") },
    { href: "/catalogue", label: t("What people bought", "Apa yang orang beli") },
    { href: "/terms", label: t("Terms", "Terma") },
    { href: "/privacy", label: t("Privacy", "Privasi") },
  ];
  return (
    <footer className="mt-auto border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="text-sm text-muted-foreground">{t("Your personal buyer across China's platforms.", "Pembeli peribadi anda di platform-platform China.")}</p>
          <SitePreferences className="mt-2" />
        </div>
        {/* Phones: a two-column grid of 44px rows. Larger screens: one line. */}
        <nav className="grid grid-cols-2 text-sm text-muted-foreground sm:flex sm:flex-wrap sm:gap-x-6 sm:gap-y-2">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="flex min-h-11 items-center transition-colors hover:text-foreground active:text-foreground sm:min-h-0"
            >
              <span className="link-underline">{l.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
