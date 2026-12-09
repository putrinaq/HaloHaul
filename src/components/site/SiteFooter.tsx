import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { getT } from "@/i18n/server";
import { ContactLines, loadBusiness, Registration } from "./Business";
import { SitePreferences } from "./SiteControls";

/**
 * On every site page. The business details are read outside <Suspense>, so
 * they're in the page's HTML (pages that render this set `instant = false`).
 */
export async function SiteFooter() {
  const [t, business] = await Promise.all([getT(), loadBusiness()]);
  const LINKS = [
    { href: "/how-it-works", label: t("How it works", "Cara ia berfungsi") },
    { href: "/pricing", label: t("Pricing", "Harga") },
    { href: "/faq", label: t("FAQ", "Soalan lazim") },
    { href: "/shipping", label: t("Shipping schedule", "Jadual penghantaran") },
    { href: "/catalogue", label: t("What people bought", "Apa yang orang beli") },
    { href: "/contact", label: t("Contact us", "Hubungi kami") },
    { href: "/terms", label: t("Terms", "Terma") },
    { href: "/refund-policy", label: t("Refund policy", "Polisi bayaran balik") },
    { href: "/privacy", label: t("Privacy", "Privasi") },
  ];
  return (
    <footer className="mt-auto border-t border-white/10">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_1.2fr]">
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="text-sm text-muted-foreground">{t("Your personal buyer across China's platforms.", "Pembeli peribadi anda di platform-platform China.")}</p>
          <SitePreferences className="mt-2" />
        </div>
        {/* Phones: a two-column grid of 44px rows. */}
        <nav aria-label={t("Site", "Laman")} className="grid grid-cols-2 content-start text-sm text-muted-foreground sm:gap-y-2">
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
        <section aria-label={t("Business details", "Butiran perniagaan")} className="text-sm sm:col-span-2 lg:col-span-1">
          <p className="font-medium text-foreground">{business.name}</p>
          <Registration business={business} className="mt-0.5" />
          <ContactLines business={business} className="mt-3" />
        </section>
      </div>
      <p className="mx-auto max-w-6xl px-4 pb-8 text-xs text-muted-foreground">
        © {new Date().getFullYear()} {business.registeredName ?? business.name}
      </p>
    </footer>
  );
}
