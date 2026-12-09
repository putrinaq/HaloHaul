import { Mail, MapPin, MessageCircle, Phone, UserRound } from "lucide-react";
import { connection } from "next/server";
import { getDb } from "@/db/client";
import { businessOf, type Business } from "@/domain/business";
import { getT } from "@/i18n/server";
import { getSettings } from "@/server/data/catalog";

// The business behind the site, from Settings → Store. Pages that show it await
// it outside <Suspense> (with `instant = false`), so it's in the HTML itself:
// payment-gateway reviewers and tools that don't run JavaScript see it too.

export async function loadBusiness(): Promise<Business> {
  await connection();
  return businessOf((await getSettings(getDb())).store);
}

/** Name, SSM registration, address and contact details, as a card. */
export async function BusinessCard({ business: b }: { business: Business }) {
  const t = await getT();
  return (
    <div className="rounded-xl border border-white/10 bg-white/3 p-4">
      <p className="font-medium text-foreground">{b.name}</p>
      <Registration business={b} className="mt-0.5 text-sm" />
      <ContactLines business={b} className="mt-3" />
      {!b.email && !b.phone && !b.contactName && b.addressLines.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">
          {t(
            "Message us on WhatsApp from the number we contact you on about your orders.",
            "Mesej kami di WhatsApp melalui nombor yang kami guna untuk menghubungi anda tentang pesanan.",
          )}
        </p>
      ) : null}
    </div>
  );
}

/** The registered name and SSM number, each on its own line; nothing when neither is set. */
export async function Registration({ business: b, className }: { business: Business; className?: string }) {
  const t = await getT();
  if (!b.registeredName && !b.registrationNo) return null;
  return (
    <div className={`text-muted-foreground ${className ?? ""}`}>
      {b.registeredName ? <p>{b.registeredName}</p> : null}
      {b.registrationNo ? (
        <p>
          {t("SSM registration no.", "No. pendaftaran SSM")} {b.registrationNo}
        </p>
      ) : null}
    </div>
  );
}

/** Address, email and WhatsApp/phone, one per line with an icon; empty ones left out. */
export async function ContactLines({ business: b, className }: { business: Business; className?: string }) {
  const t = await getT();
  const row = "flex items-start gap-2.5";
  const icon = "mt-0.5 size-4 shrink-0 text-muted-foreground";
  const link = "link-underline tap-area text-foreground";
  return (
    <ul className={`list-none! space-y-2 pl-0! text-sm ${className ?? ""}`}>
      {b.contactName ? (
        <li className={row}>
          <UserRound className={icon} aria-hidden />
          <span className="text-muted-foreground">
            {t("Contact:", "Hubungi:")} <span className="text-foreground">{b.contactName}</span>
          </span>
        </li>
      ) : null}
      {b.addressLines.length ? (
        <li className={row}>
          <MapPin className={icon} aria-hidden />
          <address className="not-italic text-muted-foreground">
            {b.addressLines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </address>
        </li>
      ) : null}
      {b.email ? (
        <li className={row}>
          <Mail className={icon} aria-hidden />
          <a href={`mailto:${b.email}`} className={`${link} break-all`}>
            {b.email}
          </a>
        </li>
      ) : null}
      {b.phone ? (
        <li className={row}>
          {b.whatsappUrl ? <MessageCircle className={icon} aria-hidden /> : <Phone className={icon} aria-hidden />}
          <span className="text-muted-foreground">
            <a href={b.whatsappUrl ?? b.telUrl!} className={link} {...(b.whatsappUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {b.phone}
            </a>
            {b.whatsappUrl ? ` (${t("WhatsApp", "WhatsApp")})` : null}
          </span>
        </li>
      ) : null}
    </ul>
  );
}
