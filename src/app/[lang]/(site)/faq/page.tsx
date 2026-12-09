import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ScrollScope } from "@/components/motion/ScrollScope";
import { PageHero } from "@/components/site/PageHero";
import { SectionTabs } from "@/components/site/SectionTabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getDb } from "@/db/client";
import { coordinationFeeDisplay } from "@/domain/fees";
import { formatMyr } from "@/domain/money";
import type { Settings } from "@/domain/settings";
import { getLocale, getT } from "@/i18n/server";
import { getSettings } from "@/server/data/catalog";
import { onlinePaymentsEnabled } from "@/server/stripe";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("FAQ", "Soalan Lazim"),
    description: t(
      "Answers about ordering from China through HaloHaul: fees, payment, shipping times, pickup, cancellations and refunds.",
      "Jawapan tentang membuat pesanan dari China melalui HaloHaul: caj, bayaran, tempoh penghantaran, pengambilan, pembatalan dan bayaran balik.",
    ),
  };
}

interface Faq {
  q: string;
  a: string;
  link?: { href: string; label: string };
}

interface Group {
  id: string;
  title: string;
  items: Faq[];
}

/** Numbers come from Settings, so the answers change when the fees or rates do. */
/** `online`: Stripe checkout is switched on, so card and online banking are offered. */
function groups(s: Settings, online: boolean): Group[] {
  const fee = coordinationFeeDisplay(s);
  const feeText = fee.wasSen !== null ? `${formatMyr(fee.sen)} (usually ${formatMyr(fee.wasSen)})` : formatMyr(fee.sen);
  const t = s.shipping.transitDays;
  const days = (m: keyof typeof t) => `${t[m].min}–${t[m].max} days`;
  const quoteDays = `${s.quote.validDays} day${s.quote.validDays === 1 ? "" : "s"}`;

  return [
    {
      id: "ordering",
      title: "Ordering",
      items: [
        {
          q: "What is HaloHaul?",
          a: "A personal buyer for China's marketplaces. You tell us what you want, we buy it for you, ship it to Malaysia with other students' orders, and hand it over on campus.",
          link: { href: "/how-it-works", label: "How it works" },
        },
        {
          q: "Which platforms can I order from?",
          a: "Taobao, Tmall, Pinduoduo, 1688, JD, Dewu, Weidian, Xianyu, Meituan, RedNote and Douyin. Paste the product link and we take it from there.",
        },
        {
          q: "I only have a photo or a RedNote post. Can you still find it?",
          a: `Yes. Choose "You have a photo" and upload a screenshot. A photo search costs ${formatMyr(s.fees.reverseSearchFeeSen)}, paid before we start, and it's taken off your order if you buy.`,
        },
        {
          q: "I'm not sure what to buy. Can you help?",
          a: `Choose "You're not sure", tell us what you need and your budget, and we'll research the options and recommend some. A consultation costs ${formatMyr(s.fees.consultationFeeSen)}, taken off your order if you go ahead.`,
        },
        {
          q: "Can you make something from my own design?",
          a: "Yes. Choose \"Custom-made\" and upload your design: a mousepad, stickers, button badges, enamel pins, keychains, cards, a book or something else. There's no fee to start; we find a maker, then send a quote like any other order. Use the biggest file you have (PNG is sharpest): the maker gets it at full size.",
        },
        {
          q: "Why do you ask for my measurements?",
          a: "Chinese sizes run differently, and every seller has their own size chart. We check your height, weight and measurements against the seller's chart to pick the right size. Save them in your account and they fill in next time.",
        },
        {
          q: "Can I order more than one item?",
          a: "Each order is one product, in any quantity up to 99 (up to 5,000 for custom-made items like stickers or cards). For different products, place one order each, or save them to your cart and submit them together. They can travel in the same batch.",
        },
        {
          q: "Is there anything you can't ship?",
          a: "Some items (batteries, liquids, magnets, blades and similar) need a special shipping line or can't be imported at all. We check every order before quoting and tell you if something can't go.",
          link: { href: "/terms#restricted", label: "Restricted items" },
        },
      ],
    },
    {
      id: "costs",
      title: "Costs",
      items: [
        {
          q: "What will I pay?",
          a: `The item at the seller's price (converted from RMB at the rate on your quote), our coordination fee of ${feeText} per order, and international shipping by weight. Campus pickup is free; Lalamove delivery is ${formatMyr(s.fees.lalamoveFeeSen)}.`,
          link: { href: "/pricing", label: "See full pricing" },
        },
        {
          q: "Why is shipping shown as a range?",
          a: "Until the warehouse weighs your item, we only have the seller's weight or a typical one for the category. You pay the top of the range; once it's weighed, anything less goes back to your HaloHaul balance.",
        },
        {
          q: "What if my parcel turns out heavier than the estimate?",
          a: `You pay the difference, but never more than ${s.shipping.overRangeCapPct}% above the top of your quoted range. We cover anything beyond that.`,
        },
        {
          q: "The listing says free shipping (包邮). Why do I still pay shipping?",
          a: "包邮 only covers delivery inside China, from the seller to our warehouse. Shipping from China to Malaysia is separate.",
        },
        {
          q: "Are there any hidden fees?",
          a: "No. Every quote lists the item, our fee and the shipping range separately, and nothing is bought until you accept it.",
        },
      ],
    },
    {
      id: "payment",
      title: "Payment",
      items: [
        {
          q: "How do I pay?",
          a: online
            ? "Accept your quote, then pay on your order page: online by card or online banking on Stripe's secure checkout (confirmed instantly), or by DuitNow transfer. For DuitNow, scan the QR code or use the details shown, pay the exact amount, then upload a screenshot of your receipt."
            : "By DuitNow. Accept your quote, scan the QR code or use the details on your order page, pay the exact amount, then upload a screenshot of your receipt.",
        },
        {
          q: "When do you buy my item?",
          a: "As soon as we've confirmed your payment has arrived. We never buy anything before you've accepted the quote and paid.",
        },
        {
          q: "How long is a quote valid?",
          a: `${quoteDays}. After that the seller's price, stock or the exchange rate may have changed, so we'll send you a new quote.`,
        },
      ],
    },
    {
      id: "shipping",
      title: "Shipping and pickup",
      items: [
        {
          q: "How long does it take?",
          a: `From the batch cutoff to campus: air ${days("air")}, air for sensitive goods ${days("air_sensitive")}, sea ${days("sea")}. Pinduoduo direct-ship orders take ${days("pdd_direct")} from purchase.`,
          link: { href: "/shipping", label: "Shipping schedule" },
        },
        {
          q: "What's a batch cutoff?",
          a: "Orders travel together in batches. To join a batch, your item must reach the warehouse with everything paid by its cutoff. Anything later moves to the next batch automatically.",
        },
        {
          q: "Where and when do I collect my order?",
          a: `At ${s.pickup.pointName}. ${s.pickup.windowText} We message you on WhatsApp when your batch arrives.`,
        },
        {
          q: "Can you deliver it to me instead?",
          a: `Yes, by Lalamove for ${formatMyr(s.fees.lalamoveFeeSen)} per person. Choose it when you order.`,
        },
        {
          q: "Can I track my order?",
          a: "Yes. Your order page shows each step, from quote to pickup, with photos from the warehouse check where available.",
          link: { href: "/orders", label: "My orders" },
        },
      ],
    },
    {
      id: "problems",
      title: "Changes and problems",
      items: [
        {
          q: "Can I cancel?",
          a: "Free of charge before you pay. After paying, until we buy the item, with a full refund. Once it's bought, contact us and we'll see what the seller allows.",
          link: { href: "/refund-policy#cancellation", label: "Refund policy" },
        },
        {
          q: "What if my item arrives wrong or damaged?",
          a: "The warehouse checks items when they arrive. If something's wrong or faulty, we take it up with the seller for a return, exchange or refund. If a parcel is damaged or lost in transit, we claim from the forwarder for you.",
        },
        {
          q: "How do refunds work?",
          a: "Money we owe you goes to your HaloHaul balance and is used on your next order. If you'd rather have it back, ask us: we refund a card payment to the same card, and a DuitNow payment to the account you paid from.",
        },
        {
          q: "Can I buy secondhand?",
          a: "Yes, for example from Xianyu. Secondhand items are sold as the seller describes them, condition can vary and they usually can't be returned.",
        },
      ],
    },
    {
      id: "account",
      title: "Account and privacy",
      items: [
        {
          q: "What do you do with my details?",
          a: "We use them only to handle your orders and contact you about them. We don't sell your data or use advertising trackers.",
          link: { href: "/privacy", label: "Privacy Policy" },
        },
        {
          q: "How do I delete my account?",
          a: "Ask us and we'll delete your personal data and photos. Order records we must keep for accounting are anonymised. You can remove saved measurements yourself, any time, in your account.",
        },
        {
          q: "Can I use the site in Bahasa Melayu, or in light colours?",
          a: "Yes. Use the BM / EN and sun / moon buttons at the top of the page (or in the menu on your phone). Your choice is remembered on that device.",
        },
      ],
    },
  ];
}

export default async function FaqPage() {
  const t = await getT();
  return (
    <div className="relative isolate overflow-x-clip">
      <PageHero
        title={t("FAQ", "Soalan Lazim")}
        lede={t("Quick answers about ordering, costs, payment, shipping and pickup.", "Jawapan ringkas tentang pesanan, kos, bayaran, penghantaran dan pengambilan.")}
      >
        <SectionTabs
          items={[
            { href: "#ordering", label: t("Ordering", "Pesanan") },
            { href: "#costs", label: t("Costs", "Kos") },
            { href: "#shipping", label: t("Shipping", "Penghantaran") },
          ]}
        />
      </PageHero>
      <ScrollScope className="mx-auto w-full max-w-3xl space-y-6 px-4 pb-20 sm:pb-28">
        <Suspense fallback={<div className="glass-panel h-96 animate-pulse" />}>
          <Answers />
        </Suspense>
        <section data-scroll-defer className="glass-panel reveal p-5 text-center sm:p-8">
          <h2 className="text-xl font-medium text-white">{t("Still have a question?", "Masih ada soalan?")}</h2>
          <p className="mt-1 text-sm text-white/60">
            {t("Message us on WhatsApp, or start an order and ask in the remarks.", "Mesej kami di WhatsApp, atau mula pesanan dan tanya dalam ruangan catatan.")}
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link href="/order/new" className="btn-primary">
              {t("Start an order", "Mula pesanan")}
            </Link>
            <Link href="/pricing" className="btn-secondary">
              {t("See pricing", "Lihat harga")}
            </Link>
          </div>
        </section>
      </ScrollScope>
    </div>
  );
}

async function Answers() {
  await connection();
  const [settings, locale] = await Promise.all([getSettings(getDb()), getLocale()]);
  const online = onlinePaymentsEnabled();
  const all = locale === "ms" ? groupsMs(settings, online) : groups(settings, online);
  // FAQ rich results in search engines.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: all.flatMap((g) => g.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))),
  };
  // Its own scope: these sections stream in after the page around them has hydrated.
  return (
    <ScrollScope className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {all.map((g) => (
        <section key={g.id} id={g.id} data-scroll-defer className="glass-panel reveal scroll-mt-28 p-5 sm:p-8">
          <h2 className="text-xl font-medium text-white">{g.title}</h2>
          <Accordion type="multiple" className="mt-4">
            {g.items.map((f) => (
              <AccordionItem key={f.q} value={f.q} className="border-white/10">
                <AccordionTrigger className="py-4 text-left text-base font-medium text-white">{f.q}</AccordionTrigger>
                <AccordionContent className="pb-4 text-[15px] leading-relaxed text-white/65">
                  <p>{f.a}</p>
                  {f.link ? (
                    <Link href={f.link.href} className="link-underline tap-area mt-2 inline-block text-white/85">
                      {f.link.label} →
                    </Link>
                  ) : null}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      ))}
    </ScrollScope>
  );
}

/** The same answers in Bahasa Melayu, in the same order and with the same anchors. */
function groupsMs(s: Settings, online: boolean): Group[] {
  const fee = coordinationFeeDisplay(s);
  const feeText = fee.wasSen !== null ? `${formatMyr(fee.sen)} (biasanya ${formatMyr(fee.wasSen)})` : formatMyr(fee.sen);
  const transit = s.shipping.transitDays;
  const days = (m: keyof typeof transit) => `${transit[m].min}–${transit[m].max} hari`;

  return [
    {
      id: "ordering",
      title: "Pesanan",
      items: [
        {
          q: "Apa itu HaloHaul?",
          a: "Pembeli peribadi untuk pasaran dalam talian China. Anda beritahu apa yang anda mahu, kami belikan untuk anda, hantar ke Malaysia bersama pesanan pelajar lain, dan serahkan di kampus.",
          link: { href: "/how-it-works", label: "Cara ia berfungsi" },
        },
        {
          q: "Dari platform mana saya boleh pesan?",
          a: "Taobao, Tmall, Pinduoduo, 1688, JD, Dewu, Weidian, Xianyu, Meituan, RedNote dan Douyin. Tampal pautan produk dan kami uruskan selebihnya.",
        },
        {
          q: "Saya cuma ada gambar atau post RedNote. Boleh carikan?",
          a: `Boleh. Pilih "Anda ada gambar" dan muat naik tangkapan skrin. Cari guna gambar berharga ${formatMyr(s.fees.reverseSearchFeeSen)}, dibayar sebelum kami mula, dan ditolak daripada pesanan jika anda beli.`,
        },
        {
          q: "Saya tak pasti nak beli apa. Boleh tolong?",
          a: `Pilih "Anda tak pasti", beritahu apa yang anda perlukan dan bajet anda, dan kami akan kaji pilihan yang ada dan cadangkan beberapa. Konsultasi berharga ${formatMyr(s.fees.consultationFeeSen)}, ditolak daripada pesanan jika anda teruskan.`,
        },
        {
          q: "Boleh buatkan sesuatu daripada reka bentuk saya sendiri?",
          a: "Boleh. Pilih \"Tempahan khas\" dan muat naik reka bentuk anda: pad tetikus, pelekat, lencana butang, pin enamel, rantai kunci, kad, buku atau lain-lain. Tiada caj untuk bermula; kami cari pembuat, kemudian hantar sebut harga seperti pesanan lain. Guna fail paling besar yang anda ada (PNG paling tajam): pembuat akan terima saiz penuhnya.",
        },
        {
          q: "Kenapa perlu beri ukuran badan?",
          a: "Saiz China berbeza, dan setiap penjual ada carta saiz sendiri. Kami semak tinggi, berat dan ukuran anda dengan carta penjual untuk pilih saiz yang betul. Simpan dalam akaun anda dan ia akan diisi secara automatik lain kali.",
        },
        {
          q: "Boleh pesan lebih daripada satu barang?",
          a: "Setiap pesanan ialah satu produk, dengan kuantiti sehingga 99 (sehingga 5,000 untuk barang tempahan khas seperti pelekat atau kad). Untuk produk berbeza, buat satu pesanan bagi setiap satu, atau simpan dalam troli dan hantar sekali gus. Semuanya boleh dihantar dalam batch yang sama.",
        },
        {
          q: "Ada barang yang tak boleh dihantar?",
          a: "Sesetengah barang (bateri, cecair, magnet, pisau dan seumpamanya) perlukan laluan penghantaran khas atau langsung tak boleh diimport. Kami semak setiap pesanan sebelum beri sebut harga dan beritahu anda jika ada yang tak boleh dihantar.",
          link: { href: "/terms#restricted", label: "Barang larangan" },
        },
      ],
    },
    {
      id: "costs",
      title: "Kos",
      items: [
        {
          q: "Berapa yang saya perlu bayar?",
          a: `Harga barang ikut harga penjual (ditukar dari RMB pada kadar dalam sebut harga anda), caj koordinasi kami ${feeText} setiap pesanan, dan penghantaran antarabangsa ikut berat. Ambil di kampus adalah percuma; penghantaran Lalamove berharga ${formatMyr(s.fees.lalamoveFeeSen)}.`,
          link: { href: "/pricing", label: "Lihat harga penuh" },
        },
        {
          q: "Kenapa caj penghantaran ditunjuk sebagai julat?",
          a: "Selagi gudang belum menimbang barang anda, kami cuma ada berat daripada penjual atau berat biasa bagi kategori itu. Anda bayar had atas julat; selepas ditimbang, jika kurang, bakinya dikembalikan ke akaun HaloHaul anda.",
        },
        {
          q: "Bagaimana jika bungkusan saya lebih berat daripada anggaran?",
          a: `Anda bayar bezanya, tetapi tidak lebih daripada ${s.shipping.overRangeCapPct}% di atas had atas julat dalam sebut harga. Selebihnya kami tanggung.`,
        },
        {
          q: "Listing kata penghantaran percuma (包邮). Kenapa saya masih bayar penghantaran?",
          a: "包邮 hanya meliputi penghantaran dalam China, dari penjual ke gudang kami. Penghantaran dari China ke Malaysia adalah berasingan.",
        },
        {
          q: "Ada caj tersembunyi?",
          a: "Tiada. Setiap sebut harga menyenaraikan barang, caj kami dan julat penghantaran secara berasingan, dan tiada apa yang dibeli sehingga anda terimanya.",
        },
      ],
    },
    {
      id: "payment",
      title: "Bayaran",
      items: [
        {
          q: "Bagaimana saya bayar?",
          a: online
            ? "Terima sebut harga anda, kemudian bayar di halaman pesanan: dalam talian dengan kad atau perbankan dalam talian di halaman bayaran selamat Stripe (disahkan serta-merta), atau melalui pindahan DuitNow. Untuk DuitNow, imbas kod QR atau guna butiran yang ditunjuk, bayar jumlah yang tepat, kemudian muat naik tangkapan skrin resit anda."
            : "Melalui DuitNow. Terima sebut harga anda, imbas kod QR atau guna butiran di halaman pesanan anda, bayar jumlah yang tepat, kemudian muat naik tangkapan skrin resit anda.",
        },
        {
          q: "Bila barang saya dibeli?",
          a: "Sebaik sahaja kami sahkan bayaran anda sudah masuk. Kami tidak akan beli apa-apa sebelum anda terima sebut harga dan bayar.",
        },
        {
          q: "Berapa lama sebut harga sah?",
          a: `${s.quote.validDays} hari. Selepas itu harga penjual, stok atau kadar tukaran mungkin sudah berubah, jadi kami akan hantar sebut harga baharu.`,
        },
      ],
    },
    {
      id: "shipping",
      title: "Penghantaran dan pengambilan",
      items: [
        {
          q: "Berapa lama masa diambil?",
          a: `Dari tarikh tutup batch hingga ke kampus: udara ${days("air")}, udara untuk barang sensitif ${days("air_sensitive")}, laut ${days("sea")}. Pesanan hantar terus Pinduoduo mengambil masa ${days("pdd_direct")} dari tarikh pembelian.`,
          link: { href: "/shipping", label: "Jadual penghantaran" },
        },
        {
          q: "Apa itu tarikh tutup batch?",
          a: "Pesanan dihantar bersama dalam batch. Untuk masuk sesuatu batch, barang anda mesti sampai di gudang dengan semua bayaran selesai sebelum tarikh tutupnya. Yang lewat akan dipindahkan ke batch seterusnya secara automatik.",
        },
        {
          q: "Di mana dan bila saya ambil pesanan saya?",
          a: `Di ${s.pickup.pointName}. ${s.pickup.windowText} Kami akan mesej anda di WhatsApp bila batch anda sampai.`,
        },
        {
          q: "Boleh hantar terus kepada saya?",
          a: `Boleh, melalui Lalamove dengan caj ${formatMyr(s.fees.lalamoveFeeSen)} setiap orang. Pilih semasa membuat pesanan.`,
        },
        {
          q: "Boleh saya jejak pesanan saya?",
          a: "Boleh. Halaman pesanan anda menunjukkan setiap langkah, dari sebut harga hingga pengambilan, dengan gambar pemeriksaan gudang jika ada.",
          link: { href: "/orders", label: "Pesanan saya" },
        },
      ],
    },
    {
      id: "problems",
      title: "Perubahan dan masalah",
      items: [
        {
          q: "Boleh saya batalkan?",
          a: "Percuma sebelum anda bayar. Selepas bayar, sehingga kami beli barang itu, dengan bayaran balik penuh. Selepas dibeli, hubungi kami dan kami akan lihat apa yang penjual benarkan.",
          link: { href: "/refund-policy#cancellation", label: "Polisi bayaran balik" },
        },
        {
          q: "Bagaimana jika barang saya salah atau rosak?",
          a: "Gudang memeriksa barang bila ia sampai. Jika ada yang salah atau rosak, kami uruskan dengan penjual untuk pemulangan, pertukaran atau bayaran balik. Jika bungkusan rosak atau hilang semasa penghantaran, kami buat tuntutan daripada forwarder untuk anda.",
        },
        {
          q: "Bagaimana bayaran balik dibuat?",
          a: "Wang yang kami terhutang kepada anda masuk ke akaun HaloHaul anda dan digunakan untuk pesanan seterusnya. Jika anda mahu wang itu dipulangkan, beritahu kami: bayaran kad dipulangkan ke kad yang sama, dan bayaran DuitNow ke akaun yang anda guna untuk bayar.",
        },
        {
          q: "Boleh beli barang terpakai?",
          a: "Boleh, contohnya dari Xianyu. Barang terpakai dijual seperti yang diterangkan oleh penjual, keadaannya mungkin berbeza dan biasanya tidak boleh dipulangkan.",
        },
      ],
    },
    {
      id: "account",
      title: "Akaun dan privasi",
      items: [
        {
          q: "Apa yang anda buat dengan maklumat saya?",
          a: "Kami gunakan hanya untuk menguruskan pesanan anda dan menghubungi anda tentangnya. Kami tidak menjual data anda atau menggunakan penjejak iklan.",
          link: { href: "/privacy", label: "Dasar Privasi" },
        },
        {
          q: "Bagaimana saya padam akaun saya?",
          a: "Beritahu kami dan kami akan padam data peribadi dan gambar anda. Rekod pesanan yang wajib kami simpan untuk perakaunan akan dijadikan tanpa nama. Anda boleh padam ukuran yang disimpan sendiri, bila-bila masa, dalam akaun anda.",
        },
        {
          q: "Boleh guna laman web ini dalam Bahasa Inggeris, atau dengan warna cerah?",
          a: "Boleh. Guna butang BM / EN dan matahari / bulan di bahagian atas halaman (atau dalam menu di telefon anda). Pilihan anda diingati pada peranti itu.",
        },
      ],
    },
  ];
}
