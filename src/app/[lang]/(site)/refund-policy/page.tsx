import type { Metadata } from "next";
import Link from "next/link";
import { BusinessCard, loadBusiness } from "@/components/site/Business";
import { LegalPage, type LegalSection } from "@/components/site/LegalPage";
import type { Business } from "@/domain/business";
import type { T } from "@/i18n/locale";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Refund Policy", "Polisi Bayaran Balik"),
    description: t(
      "Cancelling a HaloHaul order, getting a refund, and what happens when an item is wrong, faulty, lost or can't be returned.",
      "Membatalkan pesanan HaloHaul, mendapatkan bayaran balik, dan apa yang berlaku jika barang salah, rosak, hilang atau tidak boleh dipulangkan.",
    ),
  };
}

// Cancellation, refunds and returns, in one place (these were sections 11–13 of
// the terms, which now point here). Keep the two in step. The contact details
// are in the page's HTML, not streamed in behind "Loading…".
export const instant = false;

const sections = (t: T, business: Business): LegalSection[] => [
  {
    id: "summary",
    title: t("At a glance", "Ringkasan"),
    body: (
      <ul>
        <li>{t("Cancel free of charge any time before you pay.", "Batalkan secara percuma bila-bila masa sebelum anda bayar.")}</li>
        <li>
          {t(
            "After paying, cancel for a full refund until we buy the item from the seller.",
            "Selepas bayar, batalkan dengan bayaran balik penuh sehingga kami beli barang itu daripada penjual.",
          )}
        </li>
        <li>
          {t(
            "Wrong, faulty, lost or damaged items: we take it up with the seller or forwarder and pass on what we recover.",
            "Barang salah, rosak, hilang atau rosak semasa penghantaran: kami uruskan dengan penjual atau forwarder dan serahkan kepada anda apa yang kami dapat kembali.",
          )}
        </li>
        <li>
          {t(
            "Refunds go to your HaloHaul balance, or back to how you paid if you ask.",
            "Bayaran balik dimasukkan ke akaun HaloHaul anda, atau dipulangkan mengikut cara anda bayar jika anda minta.",
          )}
        </li>
        <li>
          {t(
            "Search and consultation fees pay for work already done and aren't refunded, unless the problem was ours.",
            "Caj carian dan konsultasi membayar kerja yang telah dibuat dan tidak dipulangkan, kecuali masalah itu berpunca daripada kami.",
          )}
        </li>
      </ul>
    ),
  },
  {
    id: "cancellation",
    title: t("Cancelling an order", "Membatalkan pesanan"),
    body: (
      <ul>
        <li>
          {t(
            "Before you pay: cancel free of charge from your order page.",
            "Sebelum anda bayar: batalkan secara percuma di halaman pesanan anda.",
          )}
        </li>
        <li>
          {t(
            "After paying, until we buy the item from the seller (or, for a custom-made order, place it with the maker): you can still cancel, and you get a full refund.",
            "Selepas bayar, sehingga kami beli barang daripada penjual (atau, bagi tempahan khas, membuat pesanan dengan pembuat): anda masih boleh membatalkan, dan anda akan mendapat bayaran balik penuh.",
          )}
        </li>
        <li>
          {t(
            "Once we've bought the item, the order can't be cancelled through the site. Contact us and we'll see what the seller allows; any refund then follows the seller's decision.",
            "Selepas kami beli barang itu, pesanan tidak boleh dibatalkan melalui laman web. Hubungi kami dan kami akan lihat apa yang penjual benarkan; sebarang bayaran balik kemudiannya mengikut keputusan penjual.",
          )}
        </li>
        <li>
          {t(
            "Photo search and consultation fees cover work already done and aren't refunded when you cancel.",
            "Caj cari guna gambar dan konsultasi meliputi kerja yang telah dibuat dan tidak dipulangkan apabila anda membatalkan.",
          )}
        </li>
      </ul>
    ),
  },
  {
    id: "refunds",
    title: t("Refunds", "Bayaran balik"),
    body: (
      <>
        <p>{t("You're owed money back when, for example:", "Anda berhak mendapat wang kembali apabila, contohnya:")}</p>
        <ul>
          <li>{t("you cancel a paid order before we've bought the item;", "anda membatalkan pesanan yang telah dibayar sebelum kami beli barang itu;")}</li>
          <li>
            {t(
              "the seller can't supply the item, or it fails the warehouse check;",
              "penjual tidak dapat membekalkan barang itu, atau ia gagal pemeriksaan gudang;",
            )}
          </li>
          <li>
            {t(
              "your final shipping charge, from the warehouse weigh-in, is less than you paid;",
              "caj penghantaran akhir anda, mengikut timbangan di gudang, kurang daripada yang anda bayar;",
            )}
          </li>
          <li>
            {t(
              "a parcel is lost or damaged in transit (you get what we recover from the forwarder for your item).",
              "bungkusan hilang atau rosak semasa penghantaran (anda dapat apa yang kami dapat kembali daripada forwarder untuk barang anda).",
            )}
          </li>
        </ul>
        <p>{t("How you get it:", "Cara anda menerimanya:")}</p>
        <ul>
          <li>
            {t(
              "By default it goes to your HaloHaul balance and is used on your next order.",
              "Secara asalnya ia dimasukkan ke akaun HaloHaul anda dan digunakan untuk pesanan seterusnya.",
            )}
          </li>
          <li>
            {t(
              "Prefer it back? Ask us: a card or online-banking payment made through Stripe is refunded to the same card or account, and a DuitNow transfer to the account you paid from.",
              "Mahu wang dipulangkan? Beritahu kami: bayaran kad atau perbankan dalam talian melalui Stripe dipulangkan ke kad atau akaun yang sama, dan pindahan DuitNow ke akaun yang anda guna untuk bayar.",
            )}
          </li>
          <li>
            {t(
              "Once we've sent a refund, how soon it shows depends on your bank or card issuer.",
              "Selepas kami menghantar bayaran balik, bila ia muncul bergantung pada bank atau pengeluar kad anda.",
            )}
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "returns",
    title: t("Returns, faulty and wrong items", "Pemulangan, barang rosak dan salah"),
    body: (
      <ul>
        <li>
          {t(
            "We buy from sellers in China on your behalf, so a return goes back to the seller under their own policy. We arrange it for you.",
            "Kami membeli daripada penjual di China bagi pihak anda, jadi pemulangan dibuat kepada penjual mengikut polisi mereka sendiri. Kami uruskan untuk anda.",
          )}
        </li>
        <li>
          {t(
            "If an item arrives at the warehouse wrong or faulty, we contact the seller for a return, exchange or refund, and keep you updated.",
            "Jika barang sampai di gudang dalam keadaan salah atau rosak, kami hubungi penjual untuk pemulangan, pertukaran atau bayaran balik, dan memaklumkan perkembangannya kepada anda.",
          )}
        </li>
        <li>
          {t(
            "Check your item when you collect it and tell us about any problem straight away, with photos if you can. The sooner we know, the more the seller and forwarder can do.",
            "Periksa barang anda semasa mengambilnya dan beritahu kami tentang sebarang masalah dengan segera, dengan gambar jika boleh. Lebih awal kami tahu, lebih banyak yang penjual dan forwarder boleh lakukan.",
          )}
        </li>
        <li>
          {t(
            "Changed your mind after we've bought it? Ask us. Whether it can go back depends on the seller.",
            "Berubah fikiran selepas kami beli? Tanya kami. Sama ada ia boleh dipulangkan bergantung pada penjual.",
          )}
        </li>
        <li>
          {t(
            "Sizing differs between sellers, so we can't guarantee fit. We check your measurements against the seller's chart before buying.",
            "Saiz berbeza antara penjual, jadi kami tidak dapat menjamin ia muat. Kami semak ukuran anda dengan carta saiz penjual sebelum membeli.",
          )}
        </li>
      </ul>
    ),
  },
  {
    id: "secondhand",
    title: t("Secondhand items", "Barang terpakai"),
    body: (
      <p>
        {t(
          "Secondhand items (for example from Xianyu) are sold as described by the seller. Condition can differ from the photos and they usually can't be returned. Only choose secondhand if you're comfortable with that.",
          "Barang terpakai (contohnya dari Xianyu) dijual seperti yang diterangkan oleh penjual. Keadaannya mungkin berbeza daripada gambar dan biasanya tidak boleh dipulangkan. Pilih barang terpakai hanya jika anda selesa dengan perkara itu.",
        )}
      </p>
    ),
  },
  {
    id: "custom-made",
    title: t("Custom-made items", "Tempahan khas"),
    body: (
      <p>
        {t(
          "Items made to your design can't be returned for a change of mind. If what arrives doesn't match the design and options you approved, we take it up with the maker as for any faulty item.",
          "Barang yang dibuat mengikut reka bentuk anda tidak boleh dipulangkan kerana anda berubah fikiran. Jika barang yang sampai tidak sepadan dengan reka bentuk dan pilihan yang anda luluskan, kami uruskan dengan pembuat seperti barang rosak yang lain.",
        )}
      </p>
    ),
  },
  {
    id: "not-refunded",
    title: t("What isn't refunded", "Apa yang tidak dipulangkan"),
    body: (
      <>
        <ul>
          <li>
            {t(
              "Fees for work already done: photo searches, consultations, and buying an item you then cancel.",
              "Caj bagi kerja yang telah dibuat: cari guna gambar, konsultasi, dan pembelian barang yang kemudiannya anda batalkan.",
            )}
          </li>
          <li>
            {t(
              "A photo search with no match: the search fee is kept for the work done.",
              "Cari guna gambar yang tiada padanan: caj carian tidak dipulangkan bagi kerja yang telah dibuat.",
            )}
          </li>
        </ul>
        <p>
          {t(
            "If the problem was ours, we refund these too. Nothing in this policy takes away your rights under Malaysian law, including the Consumer Protection Act 1999.",
            "Jika masalah itu berpunca daripada kami, kami pulangkan caj ini juga. Tiada apa-apa dalam polisi ini yang menghapuskan hak anda di bawah undang-undang Malaysia, termasuk Akta Pelindungan Pengguna 1999.",
          )}
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: t("Asking for a refund", "Meminta bayaran balik"),
    body: (
      <>
        <p>
          {t(
            "Message us with your order number and what went wrong. We aim to reply within 3 working days. You can also reach us from your order page, or see our",
            "Mesej kami dengan nombor pesanan anda dan masalahnya. Kami cuba membalas dalam masa 3 hari bekerja. Anda juga boleh hubungi kami dari halaman pesanan anda, atau lihat halaman",
          )}{" "}
          <Link href="/contact">{t("Contact page", "Hubungi Kami")}</Link>.
        </p>
        <BusinessCard business={business} />
      </>
    ),
  },
];

export default async function RefundPolicyPage() {
  const [t, business] = await Promise.all([getT(), loadBusiness()]);
  return (
    <LegalPage
      title={t("Refund Policy", "Polisi Bayaran Balik")}
      lede={
        <>
          {t("Cancelling, refunds and returns. Part of our", "Pembatalan, bayaran balik dan pemulangan. Sebahagian daripada")}{" "}
          <Link href="/terms" className="underline underline-offset-2">
            {t("Terms & Conditions", "Terma & Syarat")}
          </Link>
          {t(".", " kami.")}
        </>
      }
      updated={t("9 December 2026", "9 Disember 2026")}
      notice={t(
        null,
        "Ini terjemahan Bahasa Melayu bagi polisi kami. Jika terdapat sebarang perbezaan antara versi Bahasa Inggeris dan Bahasa Melayu, versi Bahasa Inggeris akan diguna pakai.",
      )}
      sections={sections(t, business)}
    />
  );
}
