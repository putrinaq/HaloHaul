import { Mail, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactLines, loadBusiness, Registration } from "@/components/site/Business";
import { PageHero } from "@/components/site/PageHero";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Contact us", "Hubungi kami"),
    description: t(
      "How to reach HaloHaul about an order, a quote or a refund: WhatsApp, email and our business details.",
      "Cara menghubungi HaloHaul tentang pesanan, sebut harga atau bayaran balik: WhatsApp, e-mel dan butiran perniagaan kami.",
    ),
  };
}

// The details come from Settings → Store and are in the page's HTML, not
// streamed in behind a placeholder.
export const instant = false;

export default async function ContactPage() {
  const [t, b] = await Promise.all([getT(), loadBusiness()]);
  return (
    <div className="relative isolate overflow-x-clip">
      <PageHero
        title={t("Contact us", "Hubungi kami")}
        lede={t(
          "Questions about an order, a quote or a refund? Message us and we'll help. We aim to reply within 3 working days.",
          "Ada soalan tentang pesanan, sebut harga atau bayaran balik? Mesej kami dan kami akan bantu. Kami cuba membalas dalam masa 3 hari bekerja.",
        )}
      />
      {/* Positioned, so it paints over the hero light (the hero is positioned too). */}
      <div className="relative mx-auto grid w-full max-w-4xl gap-6 px-4 pb-20 sm:pb-28 md:grid-cols-[1.2fr_1fr]">
        <section aria-labelledby="business" className="glass-panel p-6 sm:p-8">
          <h2 id="business" className="display text-3xl">
            {b.name}
          </h2>
          <Registration business={b} className="mt-1 text-sm" />
          <ContactLines business={b} className="mt-5 text-[15px]" />
          {b.whatsappUrl || b.email || b.telUrl ? (
            <div className="mt-6 flex flex-wrap gap-3">
              {b.whatsappUrl ? (
                <a href={b.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                  <MessageCircle className="size-4" aria-hidden />
                  {t("Message us on WhatsApp", "Mesej kami di WhatsApp")}
                </a>
              ) : b.telUrl ? (
                <a href={b.telUrl} className="btn-primary">
                  <Phone className="size-4" aria-hidden />
                  {t("Call us", "Hubungi kami")}
                </a>
              ) : null}
              {b.email ? (
                <a href={`mailto:${b.email}`} className="btn-secondary">
                  <Mail className="size-4" aria-hidden />
                  {t("Email us", "E-mel kami")}
                </a>
              ) : null}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              {t(
                "Message us on WhatsApp from the number we contact you on about your orders.",
                "Mesej kami di WhatsApp melalui nombor yang kami guna untuk menghubungi anda tentang pesanan.",
              )}
            </p>
          )}
        </section>

        <section aria-labelledby="before" className="glass-panel p-6 sm:p-8">
          <h2 id="before" className="text-base font-medium">
            {t("Before you message", "Sebelum anda mesej")}
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
            <li>
              {t("About an order? Include its order number, from", "Tentang pesanan? Sertakan nombor pesanannya, dari")}{" "}
              <Link href="/orders" className="link-underline text-foreground">
                {t("My orders", "Pesanan saya")}
              </Link>
              .
            </li>
            <li>
              {t("Many answers are in the", "Banyak jawapan ada dalam")}{" "}
              <Link href="/faq" className="link-underline text-foreground">
                {t("FAQ", "Soalan lazim")}
              </Link>
              .
            </li>
            <li>
              {t("Cancelling or asking for a refund? See our", "Mahu membatalkan atau meminta bayaran balik? Lihat")}{" "}
              <Link href="/refund-policy" className="link-underline text-foreground">
                {t("Refund Policy", "Polisi Bayaran Balik")}
              </Link>
              .
            </li>
            <li>
              {t("When's the next shipment? Check the", "Bila penghantaran seterusnya? Semak")}{" "}
              <Link href="/shipping" className="link-underline text-foreground">
                {t("shipping schedule", "jadual penghantaran")}
              </Link>
              .
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
