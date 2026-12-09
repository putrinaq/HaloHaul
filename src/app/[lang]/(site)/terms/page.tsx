import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { BusinessCard } from "@/components/site/Business";
import { LegalPage, type LegalSection } from "@/components/site/LegalPage";
import { getDb } from "@/db/client";
import { businessOf, type Business } from "@/domain/business";
import type { Settings } from "@/domain/settings";
import type { T } from "@/i18n/locale";
import { getT } from "@/i18n/server";
import { formatMyr } from "@/lib/format";
import { getRestrictedKeywords, getSettings } from "@/server/data/catalog";

// Everything here, settings included, is in the page's HTML: nothing streams in
// behind a "Loading…" placeholder, which tools that don't run JavaScript (like a
// payment-gateway review) would see instead of the details.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Terms & Conditions", "Terma & Syarat"),
    description: t(
      "The terms for ordering through HaloHaul: quotes, payment, shipping, pickup, cancellations and refunds.",
      "Terma untuk membuat pesanan melalui HaloHaul: sebut harga, bayaran, penghantaran, pengambilan, pembatalan dan bayaran balik.",
    ),
  };
}

// Have these reviewed by someone qualified in Malaysian law before relying on them.
// The BM text is a translation; the notice at the top says the English one prevails.

interface Data {
  settings: Settings;
  business: Business;
  restricted: Awaited<ReturnType<typeof getRestrictedKeywords>>;
}

const sections = (t: T, { settings: s, business, restricted }: Data): LegalSection[] => {
  return [
    {
      id: "about",
      title: t("About these terms", "Tentang terma ini"),
      body: (
        <>
          <p>
            {t(
              "These terms apply whenever you use HaloHaul or place an order with us. By creating an account or placing an order, you agree to them. HaloHaul is run by:",
              "Terma ini terpakai setiap kali anda menggunakan HaloHaul atau membuat pesanan dengan kami. Dengan membuat akaun atau membuat pesanan, anda bersetuju dengannya. HaloHaul dikendalikan oleh:",
            )}
          </p>
          <BusinessCard business={business} />
          <p>
            {t(
              "You need to be 18 or over to order, or have a parent or guardian's permission. How we handle your personal data is explained in our",
              "Anda perlu berumur 18 tahun ke atas untuk membuat pesanan, atau mendapat kebenaran ibu bapa atau penjaga. Cara kami mengendalikan data peribadi anda diterangkan dalam",
            )}{" "}
            <Link href="/privacy">{t("Privacy Policy", "Dasar Privasi")}</Link>
            {t(".", " kami.")}
          </p>
        </>
      ),
    },
    {
      id: "service",
      title: t("What we do", "Apa yang kami lakukan"),
      body: (
        <p>
          {t(
            "HaloHaul is a personal buying service. You ask us to buy an item from a Chinese marketplace; we buy it on your behalf, have it shipped to Malaysia with a forwarder, and hand it to you on campus or send it by Lalamove. We act as your agent: we are not the seller, and the item's quality and description are the seller's responsibility. We check what we can and help you when something goes wrong.",
            "HaloHaul ialah servis pembelian peribadi. Anda minta kami belikan barang dari pasaran dalam talian China; kami belikan bagi pihak anda, hantar ke Malaysia melalui forwarder, dan serahkan kepada anda di kampus atau hantar melalui Lalamove. Kami bertindak sebagai ejen anda: kami bukan penjual, dan kualiti serta penerangan barang ialah tanggungjawab penjual. Kami semak apa yang boleh dan bantu anda bila ada masalah.",
          )}
        </p>
      ),
    },
    {
      id: "account",
      title: t("Your account", "Akaun anda"),
      body: (
        <ul>
          <li>{t("Give us accurate details, including a WhatsApp number we can reach you on.", "Beri kami maklumat yang tepat, termasuk nombor WhatsApp yang boleh kami hubungi.")}</li>
          <li>
            {t(
              "Keep your sign-in to yourself. You're responsible for orders placed from your account.",
              "Jangan kongsi butiran log masuk anda. Anda bertanggungjawab atas pesanan yang dibuat dari akaun anda.",
            )}
          </li>
          <li>
            {t(
              "We may suspend an account that's used for fraud, abuse or items we can't legally handle.",
              "Kami boleh menggantung akaun yang digunakan untuk penipuan, penyalahgunaan atau barang yang tidak boleh kami uruskan secara sah.",
            )}
          </li>
        </ul>
      ),
    },
    {
      id: "requests",
      title: t("Placing a request", "Membuat permintaan"),
      body: (
        <ul>
          <li>
            {t(
              "Tell us exactly what you want: the link, option (colour, size, version) and quantity.",
              "Beritahu kami dengan tepat apa yang anda mahu: pautan, pilihan (warna, saiz, versi) dan kuantiti.",
            )}
          </li>
          <li>
            {t(
              "For clothing and other sized items we ask for your measurements and check them against the seller's size chart. Sizing differs between sellers, so we can't guarantee fit. Measure carefully and tell us how you like things to fit.",
              "Untuk pakaian dan barang lain yang bersaiz, kami minta ukuran anda dan semak dengan carta saiz penjual. Saiz berbeza antara penjual, jadi kami tidak dapat menjamin ia muat. Ukur dengan teliti dan beritahu kami bagaimana anda suka ia dipakai.",
            )}
          </li>
          <li>
            {t(
              "A photo search or consultation has a fee, paid before we start. It's credited toward your order if you go ahead, and kept for the work done if you don't. See",
              "Cari guna gambar atau konsultasi dikenakan caj, dibayar sebelum kami mula. Ia dikreditkan ke pesanan anda jika anda teruskan, dan tidak dipulangkan bagi kerja yang telah dibuat jika anda tidak teruskan. Lihat",
            )}{" "}
            <Link href="/pricing">{t("Pricing", "Harga")}</Link>.
          </li>
        </ul>
      ),
    },
    {
      id: "custom-made",
      title: t("Custom-made orders", "Tempahan khas"),
      body: (
        <ul>
          <li>
            {t(
              "For a custom-made order you upload your own design and we find a maker in China to produce it. There's no fee to start: you get a quote like any other order before anything is paid.",
              "Untuk tempahan khas, anda muat naik reka bentuk anda sendiri dan kami cari pembuat di China untuk menghasilkannya. Tiada caj untuk bermula: anda akan dapat sebut harga seperti pesanan lain sebelum apa-apa dibayar.",
            )}
          </li>
          <li>
            {t(
              "You confirm that you own your design or have permission to use it. We won't make designs that copy someone else's brand, logo or artwork without permission, or anything illegal or offensive, and we may refuse an order on those grounds.",
              "Anda mengesahkan bahawa anda memiliki reka bentuk itu atau mendapat kebenaran untuk menggunakannya. Kami tidak akan membuat reka bentuk yang meniru jenama, logo atau karya seni orang lain tanpa kebenaran, atau apa-apa yang menyalahi undang-undang atau menyinggung, dan kami boleh menolak pesanan atas alasan tersebut.",
            )}
          </li>
          <li>
            {t(
              "Printed colours can differ a little from your screen, and finish, cut and size follow the maker's usual tolerances. Send the largest, sharpest file you have; we can't improve a low-resolution image.",
              "Warna cetakan mungkin sedikit berbeza daripada skrin anda, dan kemasan, potongan serta saiz mengikut had biasa pembuat. Hantar fail paling besar dan tajam yang anda ada; kami tidak dapat memperbaiki imej beresolusi rendah.",
            )}
          </li>
          <li>
            {t(
              "Because the items are made for you, they can't be returned for a change of mind. If what arrives doesn't match the design and options you approved, we take it up with the maker as for any faulty item.",
              "Oleh sebab barang dibuat khas untuk anda, ia tidak boleh dipulangkan kerana anda berubah fikiran. Jika barang yang sampai tidak sepadan dengan reka bentuk dan pilihan yang anda luluskan, kami uruskan dengan pembuat seperti barang rosak yang lain.",
            )}
          </li>
        </ul>
      ),
    },
    {
      id: "quotes",
      title: t("Quotes and prices", "Sebut harga dan harga"),
      body: (
        <QuoteTerms s={s} t={t} />
      ),
    },
    {
      id: "payment",
      title: t("Payment", "Bayaran"),
      body: (
        <ul>
          <li>
            {t(
              "Pay on your order page: online by card or online banking through Stripe, where offered, or by DuitNow transfer to the details shown, for the exact amount, with your receipt uploaded.",
              "Bayar di halaman pesanan anda: dalam talian dengan kad atau perbankan dalam talian melalui Stripe, jika ditawarkan, atau melalui pindahan DuitNow kepada butiran yang ditunjukkan, dengan jumlah yang tepat, dan muat naik resit anda.",
            )}
          </li>
          <li>
            {t(
              "Your payment counts once it's confirmed: straight away for an online payment, or once we've checked a DuitNow transfer has arrived. Nothing is bought before that.",
              "Bayaran anda dikira selepas ia disahkan: serta-merta bagi bayaran dalam talian, atau selepas kami semak pindahan DuitNow sudah masuk. Tiada apa yang dibeli sebelum itu.",
            )}
          </li>
          <li>
            {t(
              "Online payments are processed by Stripe; we never see your card number or bank login. Your bank or card issuer may charge its own fees.",
              "Bayaran dalam talian diproses oleh Stripe; kami tidak pernah melihat nombor kad atau log masuk bank anda. Bank atau pengeluar kad anda mungkin mengenakan caj mereka sendiri.",
            )}
          </li>
          <li>
            {t(
              "If a receipt doesn't match a payment we received, we'll tell you why and the order waits until it's sorted.",
              "Jika resit tidak sepadan dengan bayaran yang kami terima, kami akan beritahu sebabnya dan pesanan akan menunggu sehingga ia diselesaikan.",
            )}
          </li>
          <li>
            {t(
              "A false or edited receipt means the order is cancelled and the account may be closed.",
              "Resit palsu atau yang diubah akan menyebabkan pesanan dibatalkan dan akaun mungkin ditutup.",
            )}
          </li>
        </ul>
      ),
    },
    {
      id: "shipping",
      title: t("Shipping and the weigh-in", "Penghantaran dan timbangan"),
      body: (
        <>
          <ShippingTerms s={s} t={t} />
          <p>
            {t("Orders travel in batches with cutoff dates (see the", "Pesanan dihantar dalam batch yang ada tarikh tutup (lihat")}{" "}
            <Link href="/shipping">{t("shipping schedule", "jadual penghantaran")}</Link>
            {t(
              "). Delivery times are estimates: customs, the forwarder and holidays can delay a batch. Import duties or taxes set by Malaysian authorities, where they apply, are payable by you.",
              "). Masa penghantaran ialah anggaran: kastam, forwarder dan cuti umum boleh melambatkan sesuatu batch. Duti import atau cukai yang ditetapkan oleh pihak berkuasa Malaysia, jika berkenaan, perlu dibayar oleh anda.",
            )}
          </p>
        </>
      ),
    },
    {
      id: "pickup",
      title: t("Pickup and delivery", "Pengambilan dan penghantaran"),
      body: (
        <PickupTerms s={s} t={t} />
      ),
    },
    {
      id: "quality",
      title: t("Quality checks, damage and loss", "Pemeriksaan kualiti, kerosakan dan kehilangan"),
      body: (
        <ul>
          <li>
            {t(
              "The warehouse checks items when they arrive and we share photos where the forwarder provides them.",
              "Gudang memeriksa barang bila ia sampai dan kami kongsi gambar jika forwarder menyediakannya.",
            )}
          </li>
          <li>
            {t(
              "If an item arrives at the warehouse wrong or faulty, we contact the seller for a return, exchange or refund under the seller's policy, and keep you updated.",
              "Jika barang sampai di gudang dalam keadaan salah atau rosak, kami hubungi penjual untuk pemulangan, pertukaran atau bayaran balik mengikut polisi penjual, dan memaklumkan perkembangannya kepada anda.",
            )}
          </li>
          <li>
            {t(
              "If a parcel is lost or damaged in transit, we claim from the forwarder and pass on to you what we recover for your item.",
              "Jika bungkusan hilang atau rosak semasa penghantaran, kami buat tuntutan daripada forwarder dan serahkan kepada anda apa yang kami dapat kembali untuk barang anda.",
            )}
          </li>
          <li>{t("Please check your item at pickup and tell us about any problem straight away.", "Sila periksa barang anda semasa mengambilnya dan beritahu kami tentang sebarang masalah dengan segera.")}</li>
        </ul>
      ),
    },
    {
      // Was three sections (cancellation, refunds, secondhand); their anchors stay for old links.
      id: "cancellation",
      title: t("Cancellation, refunds and returns", "Pembatalan, bayaran balik dan pemulangan"),
      body: (
        <>
          <span id="refunds" className="block scroll-mt-28" />
          <span id="secondhand" className="block scroll-mt-28" />
          <p>
            {t(
              "In short: you can cancel free of charge before you pay, and for a full refund after paying until we buy the item. Money we owe you goes to your HaloHaul balance, or back to how you paid if you ask. Secondhand and custom-made items can't be returned for a change of mind.",
              "Ringkasnya: anda boleh membatalkan secara percuma sebelum anda bayar, dan dengan bayaran balik penuh selepas bayar sehingga kami beli barang itu. Wang yang kami terhutang kepada anda dimasukkan ke akaun HaloHaul anda, atau dipulangkan mengikut cara anda bayar jika anda minta. Barang terpakai dan tempahan khas tidak boleh dipulangkan kerana anda berubah fikiran.",
            )}
          </p>
          <p>
            {t("The full rules are in our", "Peraturan penuh ada dalam")} <Link href="/refund-policy">{t("Refund Policy", "Polisi Bayaran Balik")}</Link>
            {t(", which forms part of these terms.", " kami, yang menjadi sebahagian daripada terma ini.")}
          </p>
        </>
      ),
    },
    {
      id: "restricted",
      title: t("Restricted and prohibited items", "Barang larangan dan terhad"),
      body: (
        <>
          <p>
            {t(
              "Some items can't go by air, need a special shipping line, or can't be imported at all. We check every order before quoting and may refuse or reroute one. We don't buy counterfeit goods or anything illegal to import into Malaysia. Currently flagged:",
              "Sesetengah barang tidak boleh dihantar melalui udara, perlukan laluan penghantaran khas, atau langsung tidak boleh diimport. Kami semak setiap pesanan sebelum memberi sebut harga dan mungkin menolak atau menukar laluannya. Kami tidak membeli barang tiruan atau apa-apa yang menyalahi undang-undang untuk diimport ke Malaysia. Yang ditanda buat masa ini:",
            )}
          </p>
          <RestrictedList items={restricted} t={t} />
        </>
      ),
    },
    {
      id: "rejection",
      title: t("Why we might turn down an order", "Sebab kami mungkin menolak pesanan"),
      body: (
        <ul>
          <li>{t("The item is restricted, counterfeit, or not allowed into Malaysia.", "Barang itu terhad, tiruan, atau tidak dibenarkan masuk ke Malaysia.")}</li>
          <li>
            {t(
              "The seller can't be verified, is out of stock, or won't ship to the warehouse.",
              "Penjual tidak dapat disahkan, kehabisan stok, atau tidak mahu menghantar ke gudang.",
            )}
          </li>
          <li>{t("The item fails the warehouse check (you're refunded for it).", "Barang itu gagal pemeriksaan gudang (anda akan dapat bayaran balik untuknya).")}</li>
          <li>
            {t(
              "We can't find a match for a photo search (the search fee is kept for the work done).",
              "Kami tidak menjumpai padanan untuk cari guna gambar (caj carian tidak dipulangkan bagi kerja yang telah dibuat).",
            )}
          </li>
        </ul>
      ),
    },
    {
      id: "liability",
      title: t("Our responsibility", "Tanggungjawab kami"),
      body: (
        <>
          <p>
            {t(
              "We take reasonable care with every order. We're not responsible for what's outside our control: a seller's description or quality, customs decisions, or delays by forwarders, couriers or authorities.",
              "Kami mengambil langkah berhati-hati yang munasabah untuk setiap pesanan. Kami tidak bertanggungjawab atas perkara di luar kawalan kami: penerangan atau kualiti barang penjual, keputusan kastam, atau kelewatan oleh forwarder, kurier atau pihak berkuasa.",
            )}
          </p>
          <p>
            {t(
              "Where we are at fault, our responsibility for an order is limited to the amount you paid us for it. Nothing in these terms takes away your rights under Malaysian law, including the Consumer Protection Act 1999.",
              "Jika kesilapan berpunca daripada kami, tanggungjawab kami bagi sesuatu pesanan terhad kepada jumlah yang anda bayar kepada kami untuknya. Tiada apa-apa dalam terma ini yang menghapuskan hak anda di bawah undang-undang Malaysia, termasuk Akta Pelindungan Pengguna 1999.",
            )}
          </p>
        </>
      ),
    },
    {
      id: "changes",
      title: t("Changes, law and contact", "Perubahan, undang-undang dan hubungan"),
      body: (
        <>
          <p>
            {t(
              "We may update these terms; the date at the top shows the latest version. Orders already placed follow the terms that applied when you placed them. These terms are governed by the laws of Malaysia.",
              "Kami mungkin mengemas kini terma ini; tarikh di bahagian atas menunjukkan versi terkini. Pesanan yang telah dibuat tertakluk kepada terma yang terpakai semasa anda membuatnya. Terma ini ditadbir oleh undang-undang Malaysia.",
            )}
          </p>
          <p>
            {t(
              "Questions or complaints: contact us using the details in section 1 or on our",
              "Soalan atau aduan: hubungi kami menggunakan butiran dalam bahagian 1 atau di halaman",
            )}{" "}
            <Link href="/contact">{t("Contact page", "Hubungi Kami")}</Link>
            {t(". We aim to reply within 3 working days.", ". Kami cuba membalas dalam masa 3 hari bekerja.")}
          </p>
        </>
      ),
    },
  ];
};

export default async function TermsPage() {
  await connection();
  const db = getDb();
  const [t, settings, restricted] = await Promise.all([getT(), getSettings(db), getRestrictedKeywords(db)]);
  const data: Data = { settings, business: businessOf(settings.store), restricted };
  return (
    <LegalPage
      title={t("Terms & Conditions", "Terma & Syarat")}
      lede={t("The plain-language terms for ordering through HaloHaul.", "Terma dalam bahasa mudah untuk membuat pesanan melalui HaloHaul.")}
      updated={t("9 December 2026", "9 Disember 2026")}
      notice={t(
        null,
        "Ini terjemahan Bahasa Melayu bagi terma kami. Jika terdapat sebarang perbezaan antara versi Bahasa Inggeris dan Bahasa Melayu, versi Bahasa Inggeris akan diguna pakai.",
      )}
      sections={sections(t, data)}
    >
      {/* Old links pointed at /terms#privacy. */}
      <section id="privacy" className="scroll-mt-28 rounded-2xl border border-white/10 bg-white/3 p-5">
        <p>
          {t("Looking for how we use your personal data? Read our", "Mencari cara kami menggunakan data peribadi anda? Baca")}{" "}
          <Link href="/privacy">{t("Privacy Policy", "Dasar Privasi")}</Link>
          {t(".", " kami.")}
        </p>
      </section>
    </LegalPage>
  );
}

function QuoteTerms({ s, t }: { s: Settings; t: T }) {
  const days = s.quote.validDays;
  return (
    <ul>
      <li>
        {t(
          "Every quote shows, separately: the item at cost (in RMB, with the exchange rate used), our coordination fee, a shipping estimate range and any delivery fee.",
          "Setiap sebut harga menunjukkan secara berasingan: harga asal barang (dalam RMB, dengan kadar tukaran yang digunakan), caj koordinasi kami, julat anggaran penghantaran dan sebarang caj penghantaran tempatan.",
        )}
      </li>
      <li>
        {t(
          `A quote is open for ${days} day${days === 1 ? "" : "s"}. After that, prices, stock and exchange rates can change and we'll send a new quote.`,
          `Sebut harga sah selama ${days} hari. Selepas itu, harga, stok dan kadar tukaran boleh berubah dan kami akan hantar sebut harga baharu.`,
        )}
      </li>
      <li>
        {t(
          "Promotional prices apply to orders quoted while the promotion runs.",
          "Harga promosi terpakai bagi pesanan yang diberi sebut harga semasa promosi berlangsung.",
        )}
      </li>
    </ul>
  );
}

function ShippingTerms({ s, t }: { s: Settings; t: T }) {
  return (
    <ul>
      <li>
        {t(
          "Shipping is estimated from the seller's weight or typical weights for the category, so it's shown as a range.",
          "Caj penghantaran dianggarkan daripada berat yang diberi penjual atau berat biasa bagi kategori itu, jadi ia ditunjukkan sebagai julat.",
        )}
      </li>
      <li>{t("When you pay, we collect the top of the range.", "Semasa anda bayar, kami kutip had atas julat itu.")}</li>
      <li>
        {t(
          "Your final shipping charge comes from the warehouse weigh-in. If it's less than you paid, the difference goes to your HaloHaul balance (or is refunded in cash on request).",
          "Caj penghantaran akhir anda ikut timbangan di gudang. Jika kurang daripada yang anda bayar, bezanya masuk ke akaun HaloHaul anda (atau dipulangkan secara tunai jika diminta).",
        )}
      </li>
      <li>
        {t(
          `If it's more, you pay the difference, but never more than ${s.shipping.overRangeCapPct}% above the top of the quoted range. We cover anything beyond that.`,
          `Jika lebih, anda bayar bezanya, tetapi tidak lebih daripada ${s.shipping.overRangeCapPct}% di atas had atas julat dalam sebut harga. Selebihnya kami tanggung.`,
        )}
      </li>
    </ul>
  );
}

function PickupTerms({ s, t }: { s: Settings; t: T }) {
  return (
    <ul>
      <li>
        {t(`Campus pickup is free, at ${s.pickup.pointName}.`, `Pengambilan di kampus adalah percuma, di ${s.pickup.pointName}.`)} {s.pickup.windowText}
      </li>
      <li>
        {t(
          `Lalamove delivery is ${formatMyr(s.fees.lalamoveFeeSen)} per person, to the address you give us.`,
          `Penghantaran Lalamove berharga ${formatMyr(s.fees.lalamoveFeeSen)} setiap orang, ke alamat yang anda berikan.`,
        )}
      </li>
      <li>{t("Nothing is released while a shipping balance is owed.", "Tiada barang dilepaskan selagi ada baki caj penghantaran yang belum dibayar.")}</li>
      <li>
        {t(
          "Can't make the pickup window? Tell us and we'll arrange another time.",
          "Tak dapat datang pada waktu pengambilan? Beritahu kami dan kami akan aturkan masa lain.",
        )}
      </li>
    </ul>
  );
}

function RestrictedList({ items, t }: { items: Data["restricted"]; t: T }) {
  if (items.length === 0) return <p>{t("No items are flagged right now.", "Tiada barang yang ditanda buat masa ini.")}</p>;
  // Keywords that share a note (e.g. English and Chinese spellings) are listed once.
  const seen = new Set<string>();
  const notes = items.filter((i) => !i.note || (!seen.has(i.note) && (seen.add(i.note), true)));
  return (
    <ul>
      {notes.map((i) => (
        <li key={i.keyword}>
          <span className="text-foreground">{i.keyword}</span>
          {i.note ? ` — ${i.note}` : null}
        </li>
      ))}
    </ul>
  );
}
