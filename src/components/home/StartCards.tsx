import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { SectionHeading } from "./SectionHeading";
import { getT } from "@/i18n/server";
import { asset } from "@/lib/asset";

export async function StartCards() {
  const t = await getT();
  const CARDS = [
    {
      path: "url",
      title: t("You have a link", "Anda ada pautan"),
      body: t(
        "Drop in any URL from a supported platform. We verify the seller and prepare your quote.",
        "Tampal mana-mana URL daripada platform yang disokong. Kami semak penjual dan sediakan sebut harga anda.",
      ),
      image: asset("/images/start-link.webp"),
    },
    {
      path: "reverse_search",
      title: t("You have a photo", "Anda ada gambar"),
      body: t(
        "Upload a screenshot from TikTok, RedNote, Pinterest, or anywhere. We find the closest match.",
        "Muat naik tangkapan skrin dari TikTok, RedNote, Pinterest atau mana-mana. Kami cari padanan yang paling hampir.",
      ),
      image: asset("/images/start-photo.webp"),
    },
    {
      path: "consultation",
      title: t("You're not sure", "Anda tak pasti"),
      body: t(
        "Share your budget and what you need. We research the options and recommend what to buy.",
        "Kongsi bajet dan apa yang anda perlukan. Kami kaji pilihan yang ada dan cadangkan apa yang patut dibeli.",
      ),
      image: asset("/images/start-consult.webp"),
    },
  ] as const;
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
      <SectionHeading title={t("How would you like to start?", "Bagaimana anda mahu bermula?")} />
      {/* Three cards: a swipeable row on phones, a grid from tablets up. */}
      <div
        role="list"
        aria-label={t("Ways to start an order", "Cara untuk mula pesanan")}
        className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0"
      >
        {CARDS.map((c, i) => (
          <Link
            key={c.path}
            href={`/order/new?path=${c.path}`}
            role="listitem"
            data-scroll-defer
            style={{ "--d": i }}
            className="theme-dark reveal group relative isolate flex h-72 w-[82%] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl p-6 sm:h-80 md:w-auto"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-optimised static image */}
            <img
              src={c.image}
              alt=""
              loading="lazy"
              className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-[1.2s] ease-(--ease-out-expo) group-hover:scale-[1.06]"
            />
            <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/30 to-transparent" />
            <span className="glass absolute top-5 right-5 grid size-10 place-items-center rounded-full opacity-0 transition-all duration-500 ease-(--ease-out-expo) group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:opacity-100">
              <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
            </span>
            <h3 className="display text-3xl text-white">{c.title}</h3>
            <p className="mt-2 text-sm text-white/80">{c.body}</p>
          </Link>
        ))}
      </div>
      <Link
        href="/order/new?path=custom"
        className="group mt-4 flex items-center justify-between gap-4 rounded-2xl border border-white/12 px-6 py-5 transition-colors hover:border-white/30 hover:bg-white/5"
      >
        <span>
          <span className="display block text-2xl text-white">{t("Want it custom-made?", "Mahu tempahan khas?")}</span>
          <span className="mt-1 block text-sm text-white/70">
            {t(
              "Your own design on a mousepad, stickers, badges, pins, keychains, cards or a book.",
              "Reka bentuk anda sendiri pada pad tetikus, pelekat, lencana, pin, rantai kunci, kad atau buku.",
            )}
          </span>
        </span>
        <ArrowUpRight className="size-5 shrink-0 transition-transform duration-500 group-hover:rotate-45" aria-hidden />
      </Link>
    </section>
  );
}
