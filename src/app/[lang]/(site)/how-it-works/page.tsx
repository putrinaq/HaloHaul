import { ArrowRight, BatteryWarning, Package, Plane, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { ScrollScope } from "@/components/motion/ScrollScope";
import { JourneyDiagram } from "@/components/site/JourneyDiagram";
import { PageHero } from "@/components/site/PageHero";
import { PanelHeading } from "@/components/site/PanelHeading";
import { Price } from "@/components/site/Price";
import { SectionTabs } from "@/components/site/SectionTabs";
import { getDb } from "@/db/client";
import { coordinationFeeDisplay } from "@/domain/fees";
import type { T } from "@/i18n/locale";
import { getT } from "@/i18n/server";
import { formatMyr } from "@/lib/format";
import { getSettings } from "@/server/data/catalog";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("How it works", "Cara ia berfungsi") };
}

const steps = (t: T) => [
  {
    title: t("Tell us what you want", "Beritahu kami apa yang anda mahu"),
    body: t(
      "Paste a product link from Taobao, Pinduoduo, 1688, JD, Dewu, Weidian, Xianyu, Meituan, RedNote or Douyin — or upload a screenshot, or just describe what you need. Measurements you give us are checked against the seller's size chart.",
      "Tampal pautan produk dari Taobao, Pinduoduo, 1688, JD, Dewu, Weidian, Xianyu, Meituan, RedNote atau Douyin — atau muat naik tangkapan skrin, atau terangkan sahaja apa yang anda perlukan. Ukuran yang anda beri akan disemak dengan carta saiz penjual.",
    ),
  },
  {
    title: t("Get a clear quote", "Dapatkan sebut harga yang jelas"),
    body: t(
      "We check the seller, stock and options, then send a quote with every line separate: the item at cost (in RMB and ringgit, with the exchange rate), our coordination fee, and a shipping estimate range.",
      "Kami semak penjual, stok dan pilihan, kemudian hantar sebut harga dengan setiap baris berasingan: harga asal barang (dalam RMB dan ringgit, dengan kadar tukaran), caj koordinasi kami dan julat anggaran penghantaran.",
    ),
  },
  {
    title: t("Approve and pay", "Luluskan dan bayar"),
    body: t(
      "Nothing is bought until you accept the quote and pay. We collect the top of the shipping estimate; after the warehouse weighs your parcel, anything less is credited to your HaloHaul balance.",
      "Tiada apa yang dibeli sehingga anda terima sebut harga dan bayar. Kami kutip had atas anggaran penghantaran; selepas gudang menimbang bungkusan anda, jika kurang, bakinya dikreditkan ke akaun HaloHaul anda.",
    ),
  },
  {
    title: t("We buy, check and ship", "Kami beli, periksa dan hantar"),
    body: t(
      "We order from the seller, the forwarder's warehouse receives and checks it, and it joins the next consolidated batch to Malaysia — by air or sea, your choice.",
      "Kami pesan daripada penjual, gudang forwarder terima dan periksa barang itu, kemudian ia masuk batch gabungan seterusnya ke Malaysia — melalui udara atau laut, anda yang pilih.",
    ),
  },
  {
    title: t("Collect on campus", "Ambil di kampus"),
    body: t(
      "When the batch lands we message you with the pickup window. Prefer delivery? Choose Lalamove when you order.",
      "Bila batch sampai, kami mesej anda waktu pengambilan. Lebih suka dihantar? Pilih Lalamove semasa membuat pesanan.",
    ),
  },
];

const notes = (t: T) => [
  {
    icon: Package,
    text: t(
      "Free shipping (包邮) on a listing only covers delivery inside China. International shipping still applies.",
      "Penghantaran percuma (包邮) pada sesuatu listing hanya meliputi penghantaran dalam China. Caj penghantaran antarabangsa masih dikenakan.",
    ),
  },
  {
    icon: Plane,
    text: t(
      "PDD direct-ship orders skip the forwarder: you pay the item and our fee, and PDD sets the delivery time.",
      "Pesanan hantar terus PDD tidak melalui forwarder: anda bayar barang dan caj kami, dan PDD yang tentukan masa penghantaran.",
    ),
  },
  {
    icon: BatteryWarning,
    text: t(
      "Some items (batteries, liquids, magnets, blades) need a special line or can't ship. We check before quoting.",
      "Sesetengah barang (bateri, cecair, magnet, pisau) perlukan laluan khas atau tak boleh dihantar. Kami semak sebelum beri sebut harga.",
    ),
  },
  {
    icon: Wallet,
    text: t("Nothing is released for pickup while a shipping balance is owed.", "Tiada barang dilepaskan untuk diambil selagi ada baki caj penghantaran yang belum dibayar."),
  },
];

export default async function HowItWorksPage() {
  const t = await getT();
  const STEPS = steps(t);
  const NOTES = notes(t);
  return (
    <div className="relative isolate overflow-x-clip">
      <PageHero
        title={t("How it works", "Cara ia berfungsi")}
        lede={t("A personal buyer for China's marketplaces, with every fee shown before you pay.", "Pembeli peribadi untuk pasaran dalam talian China, dengan setiap caj ditunjuk sebelum anda bayar.")}
      >
        <SectionTabs
          items={[
            { href: "#journey", label: t("Journey", "Perjalanan") },
            { href: "#steps", label: t("Steps", "Langkah") },
            { href: "#fees", label: t("Fees", "Caj") },
            { href: "#good-to-know", label: t("Good to know", "Perlu tahu") },
          ]}
        />
      </PageHero>

      <ScrollScope className="mx-auto w-full max-w-3xl space-y-6 px-4 pb-20 sm:pb-28">
        <section id="journey" data-scroll-defer className="glass-panel reveal scroll-mt-28 p-5 sm:p-8">
          <PanelHeading title={t("The journey", "Perjalanannya")} caption={t("Where your order goes, and who handles each part.", "Ke mana pesanan anda pergi, dan siapa yang uruskan setiap bahagian.")} />
          <div className="mt-8">
            <JourneyDiagram />
          </div>
        </section>

        <section id="steps" data-scroll-defer className="glass-panel reveal scroll-mt-28 p-5 sm:p-8">
          <PanelHeading title={t("The steps", "Langkah-langkahnya")} caption={t("From link to pickup.", "Daripada pautan hingga pengambilan.")} />
          <ol className="mt-6 divide-y divide-white/8">
            {STEPS.map((s, i) => (
              <li key={s.title} data-scroll-defer style={{ "--d": i }} className="reveal flex gap-4 py-5 first:pt-0 last:pb-0">
                <span className="icon-chip tabular-nums">{i + 1}</span>
                <div>
                  <h3 className="font-medium text-white">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/60">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="fees" data-scroll-defer className="glass-panel reveal scroll-mt-28 p-5 sm:p-8">
          <PanelHeading title={t("Fees", "Caj")} caption={t("Set in advance and shown on every quote.", "Ditetapkan lebih awal dan ditunjuk dalam setiap sebut harga.")} />
          <Suspense fallback={<div className="mt-6 h-64 animate-pulse rounded-xl bg-white/5" />}>
            <FeeRows />
          </Suspense>
          <Link href="/pricing" className="link-underline tap-area mt-5 inline-flex items-center gap-1.5 text-sm text-white/80">
            {t("Shipping rates and a worked example", "Kadar penghantaran dan contoh pengiraan")}
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </section>

        <section id="good-to-know" data-scroll-defer className="glass-panel reveal scroll-mt-28 p-5 sm:p-8">
          <PanelHeading title={t("Good to know", "Perlu tahu")} caption={t("The fine print, in plain words.", "Perkara kecil yang penting, dalam bahasa mudah.")} />
          <ul className="mt-6 space-y-4">
            {NOTES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex gap-4 text-sm leading-relaxed text-white/70">
                <span className="icon-chip">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="pt-2">{text}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 border-t border-white/8 pt-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <Link href="/order/new" className="btn-primary group">
                {t("Start an order", "Mula pesanan")}
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <Link href="/shipping" className="btn-secondary">
                {t("See the shipping schedule", "Lihat jadual penghantaran")}
              </Link>
            </div>
            <p className="mt-4 text-center text-xs text-white/45">
              {t("By ordering you agree to our", "Dengan membuat pesanan, anda bersetuju dengan")}{" "}
              <Link href="/terms" className="link-underline tap-area text-white/70">
                {t("Terms & Conditions", "Terma & Syarat")}
              </Link>{" "}
              {t("and", "dan")}{" "}
              <Link href="/privacy" className="link-underline tap-area text-white/70">
                {t("Privacy Policy", "Dasar Privasi")}
              </Link>
              {t(".", " kami.")}
            </p>
          </div>
        </section>
      </ScrollScope>
    </div>
  );
}

async function FeeRows() {
  await connection();
  const [s, t] = await Promise.all([getSettings(getDb()), getT()]);
  const fee = coordinationFeeDisplay(s);
  const perOrder = t("Per order, on every quote", "Setiap pesanan, dalam setiap sebut harga");
  const rows: Array<[string, ReactNode, string]> = [
    [t("Coordination fee", "Caj koordinasi"), <Price key="fee" sen={fee.sen} wasSen={fee.wasSen} />, fee.label ? `${fee.label}. ${perOrder}` : perOrder],
    [t("Photo search", "Cari guna gambar"), formatMyr(s.fees.reverseSearchFeeSen), t("Paid before we search; credited if you order", "Dibayar sebelum kami cari; dikreditkan jika anda membuat pesanan")],
    [t("Consultation", "Konsultasi"), formatMyr(s.fees.consultationFeeSen), t("Paid before we research; credited if you order", "Dibayar sebelum kami buat kajian; dikreditkan jika anda membuat pesanan")],
    [t("Lalamove delivery", "Penghantaran Lalamove"), formatMyr(s.fees.lalamoveFeeSen), t("Optional, per person", "Pilihan, setiap orang")],
    [t("Campus pickup", "Ambil di kampus"), t("Free", "Percuma"), s.pickup.pointName],
  ];
  return (
    <dl className="mt-6 overflow-hidden rounded-xl border border-white/8">
      {rows.map(([name, price, note]) => (
        <div
          key={name}
          className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 border-b border-white/8 bg-white/2 px-4 py-3.5 last:border-b-0 sm:grid-cols-[12rem_1fr_auto] sm:items-center"
        >
          <dt className="text-sm font-medium text-white">{name}</dt>
          <dd className="col-start-1 text-xs text-white/50 sm:col-start-2 sm:row-start-1 sm:text-sm">{note}</dd>
          <dd className="col-start-2 row-span-2 row-start-1 self-center text-right text-sm font-medium text-white tabular-nums sm:col-start-3 sm:row-span-1">
            {price}
          </dd>
        </div>
      ))}
    </dl>
  );
}
