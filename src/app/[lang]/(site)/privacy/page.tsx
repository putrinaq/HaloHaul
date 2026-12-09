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
    title: t("Privacy Policy", "Dasar Privasi"),
    description: t(
      "How HaloHaul collects, uses and protects your personal data under Malaysia's Personal Data Protection Act 2010.",
      "Cara HaloHaul mengumpul, menggunakan dan melindungi data peribadi anda di bawah Akta Perlindungan Data Peribadi 2010.",
    ),
  };
}

// Written for the Personal Data Protection Act 2010 (as amended in 2024).
// The Act asks for this notice in Malay as well as English. Have both
// reviewed by someone qualified in Malaysian law before relying on them.

// The contact details are in the page's HTML, not streamed in behind "Loading…".
export const instant = false;

const sections = (t: T, business: Business): LegalSection[] => [
  {
    id: "who",
    title: t("Who we are", "Siapa kami"),
    body: (
      <>
        <p>
          {t(
            "HaloHaul is the data user responsible for your personal data under Malaysia's Personal Data Protection Act 2010 (PDPA). This policy explains what we collect, why, who we share it with and your rights. Contact:",
            "HaloHaul ialah pengguna data yang bertanggungjawab atas data peribadi anda di bawah Akta Perlindungan Data Peribadi 2010 (PDPA) Malaysia. Dasar ini menerangkan apa yang kami kumpul, sebabnya, dengan siapa kami kongsi dan hak anda. Hubungi:",
          )}
        </p>
        <BusinessCard business={business} />
      </>
    ),
  },
  {
    id: "collect",
    title: t("What we collect", "Apa yang kami kumpul"),
    body: (
      <ul>
        <li>
          <strong>{t("Account:", "Akaun:")}</strong> {t("your name, email address and sign-in details.", "nama, alamat e-mel dan butiran log masuk anda.")}
        </li>
        <li>
          <strong>{t("Contact:", "Hubungan:")}</strong>{" "}
          {t(
            "your WhatsApp number and campus, and a delivery address if you choose Lalamove.",
            "nombor WhatsApp dan kampus anda, serta alamat penghantaran jika anda memilih Lalamove.",
          )}
        </li>
        <li>
          <strong>{t("Orders:", "Pesanan:")}</strong>{" "}
          {t(
            "the links, items, options, notes and messages you send us, and your order history.",
            "pautan, barang, pilihan, catatan dan mesej yang anda hantar kepada kami, serta sejarah pesanan anda.",
          )}
        </li>
        <li>
          <strong>{t("Measurements and prescriptions:", "Ukuran dan preskripsi:")}</strong>{" "}
          {t(
            "body measurements (such as height, weight and chest) and, for glasses or contact lenses, your prescription.",
            "ukuran badan (seperti tinggi, berat dan dada) dan, untuk cermin mata atau kanta lekap, preskripsi anda.",
          )}
        </li>
        <li>
          <strong>{t("Photos:", "Gambar:")}</strong>{" "}
          {t(
            "pictures you upload, such as screenshots for a photo search, designs for a custom-made order, and payment receipts. Receipts can show your name and bank; we use them only to confirm payment. Designs are also kept at full size, without location or camera details, so the maker can print them.",
            "gambar yang anda muat naik, seperti tangkapan skrin untuk cari guna gambar, reka bentuk untuk tempahan khas, dan resit bayaran. Resit mungkin menunjukkan nama dan bank anda; kami gunakannya hanya untuk mengesahkan bayaran. Reka bentuk juga disimpan dalam saiz penuh, tanpa butiran lokasi atau kamera, supaya pembuat boleh mencetaknya.",
          )}
        </li>
        <li>
          <strong>{t("WhatsApp messages:", "Mesej WhatsApp:")}</strong>{" "}
          {t(
            "what you send us on WhatsApp, including photos and voice messages, and our replies.",
            "apa yang anda hantar kepada kami di WhatsApp, termasuk gambar dan mesej suara, serta balasan kami.",
          )}
        </li>
        <li>
          <strong>{t("Payments:", "Bayaran:")}</strong>{" "}
          {t(
            "amounts, dates and references. Card and online banking payments are handled by Stripe on its own secure page: we never see or store your card number or bank login.",
            "jumlah, tarikh dan rujukan. Bayaran kad dan perbankan dalam talian dikendalikan oleh Stripe di halaman selamatnya sendiri: kami tidak pernah melihat atau menyimpan nombor kad atau log masuk bank anda.",
          )}
        </li>
        <li>
          <strong>{t("Technical:", "Teknikal:")}</strong>{" "}
          {t(
            "for security, your sign-in sessions record your IP address and browser type.",
            "untuk keselamatan, sesi log masuk anda merekodkan alamat IP dan jenis pelayar anda.",
          )}
        </li>
      </ul>
    ),
  },
  {
    id: "sources",
    title: t("Where it comes from", "Dari mana datangnya"),
    body: (
      <p>
        {t(
          "Almost everything comes from you. Our forwarder adds your parcel's weight, size and quality-check photos when it reaches the warehouse.",
          "Hampir semuanya datang daripada anda. Forwarder kami menambah berat, saiz dan gambar pemeriksaan kualiti bungkusan anda bila ia sampai di gudang.",
        )}
      </p>
    ),
  },
  {
    id: "use",
    title: t("Why we use it", "Kenapa kami menggunakannya"),
    body: (
      <ul>
        <li>{t("To source, quote, buy, ship and hand over your orders.", "Untuk mencari, memberi sebut harga, membeli, menghantar dan menyerahkan pesanan anda.")}</li>
        <li>{t("To contact you about your orders by WhatsApp or email.", "Untuk menghubungi anda tentang pesanan anda melalui WhatsApp atau e-mel.")}</li>
        <li>
          {t(
            "To choose the right size or lens (measurements and prescriptions are used for nothing else).",
            "Untuk memilih saiz atau kanta yang betul (ukuran dan preskripsi tidak digunakan untuk tujuan lain).",
          )}
        </li>
        <li>
          {t(
            "To confirm payments, settle balances and keep the accounting records the law requires.",
            "Untuk mengesahkan bayaran, menyelesaikan baki dan menyimpan rekod perakaunan yang dikehendaki oleh undang-undang.",
          )}
        </li>
        <li>{t("To keep accounts secure and prevent fraud.", "Untuk memastikan akaun selamat dan mencegah penipuan.")}</li>
        <li>
          {t(
            "To improve the service, using totals and trends that don't identify you.",
            "Untuk menambah baik servis, menggunakan jumlah dan trend yang tidak mengenal pasti anda.",
          )}
        </li>
      </ul>
    ),
  },
  {
    id: "consent",
    title: t("Your consent, and what's required", "Persetujuan anda, dan apa yang diwajibkan"),
    body: (
      <>
        <p>
          {t(
            "By creating an account or placing an order, you consent to us processing your data as described here. Entering a prescription is your explicit consent for us to use that health information to fulfil your order.",
            "Dengan membuat akaun atau membuat pesanan, anda bersetuju kami memproses data anda seperti yang diterangkan di sini. Memasukkan preskripsi ialah persetujuan nyata anda untuk kami menggunakan maklumat kesihatan itu bagi memenuhi pesanan anda.",
          )}
        </p>
        <p>
          {t(
            "Your name, email, WhatsApp number and the details of what you want are required: without them we can't take your order. Saved measurements, your campus and photos for orders that don't need them are optional.",
            "Nama, e-mel, nombor WhatsApp dan butiran apa yang anda mahu adalah wajib: tanpanya kami tidak dapat menerima pesanan anda. Ukuran yang disimpan, kampus anda dan gambar bagi pesanan yang tidak memerlukannya adalah pilihan.",
          )}
        </p>
      </>
    ),
  },
  {
    id: "share",
    title: t("Who we share it with", "Dengan siapa kami berkongsi"),
    body: (
      <>
        <ul>
          <li>
            <strong>{t("Our forwarder:", "Forwarder kami:")}</strong>{" "}
            {t(
              "the order and parcel details needed to receive, check and ship your item.",
              "butiran pesanan dan bungkusan yang diperlukan untuk menerima, memeriksa dan menghantar barang anda.",
            )}
          </li>
          <li>
            <strong>Lalamove:</strong>{" "}
            {t("your name, phone number and address, only if you choose delivery.", "nama, nombor telefon dan alamat anda, hanya jika anda memilih penghantaran.")}
          </li>
          <li>
            <strong>{t("Sellers:", "Penjual:")}</strong>{" "}
            {t(
              "nothing that identifies you. We buy under our own account and ship to the forwarder's warehouse.",
              "tiada apa-apa yang mengenal pasti anda. Kami membeli menggunakan akaun kami sendiri dan menghantar ke gudang forwarder.",
            )}
          </li>
          <li>
            <strong>{t("Makers, for custom-made orders:", "Pembuat, untuk tempahan khas:")}</strong>{" "}
            {t(
              "your design files and what to make from them, but not your name or contact details.",
              "fail reka bentuk anda dan apa yang perlu dibuat daripadanya, tetapi bukan nama atau butiran hubungan anda.",
            )}
          </li>
          <li>
            <strong>Stripe:</strong>{" "}
            {t(
              "if you pay online, your email address, the order number and the amount. Stripe processes the payment and keeps its own records as the law requires (see stripe.com/privacy).",
              "jika anda bayar dalam talian, alamat e-mel anda, nombor pesanan dan jumlahnya. Stripe memproses bayaran itu dan menyimpan rekodnya sendiri seperti yang dikehendaki oleh undang-undang (lihat stripe.com/privacy).",
            )}
          </li>
          <li>
            <strong>{t("Service providers that run the site for us:", "Penyedia servis yang menjalankan laman web untuk kami:")}</strong>{" "}
            {t(
              "our hosting provider, Cloudflare (photo storage), Resend (email delivery) and Meta (WhatsApp messages). They process data only on our instructions.",
              "penyedia hosting kami, Cloudflare (storan gambar), Resend (penghantaran e-mel) dan Meta (mesej WhatsApp). Mereka memproses data hanya atas arahan kami.",
            )}
          </li>
          <li>
            <strong>{t("Authorities:", "Pihak berkuasa:")}</strong> {t("when the law requires it.", "apabila dikehendaki oleh undang-undang.")}
          </li>
        </ul>
        <p>
          {t(
            "We don't sell your data, and we don't use advertising trackers.",
            "Kami tidak menjual data anda, dan kami tidak menggunakan penjejak iklan.",
          )}
        </p>
      </>
    ),
  },
  {
    id: "transfers",
    title: t("Transfers outside Malaysia", "Pemindahan ke luar Malaysia"),
    body: (
      <p>
        {t(
          "Some of these providers store or process data outside Malaysia (for example in Singapore, the EU or the United States), and our forwarder and the makers of custom-made items are in China. We only use providers with appropriate safeguards, and only share what each one needs.",
          "Sesetengah penyedia ini menyimpan atau memproses data di luar Malaysia (contohnya di Singapura, Kesatuan Eropah atau Amerika Syarikat), dan forwarder kami serta pembuat barang tempahan khas berada di China. Kami hanya menggunakan penyedia yang mempunyai perlindungan yang sewajarnya, dan hanya berkongsi apa yang diperlukan oleh setiap satu.",
        )}
      </p>
    ),
  },
  {
    id: "security",
    title: t("How we protect it", "Cara kami melindunginya"),
    body: (
      <ul>
        <li>{t("The site only works over an encrypted connection (HTTPS).", "Laman web ini hanya berfungsi melalui sambungan yang disulitkan (HTTPS).")}</li>
        <li>
          {t(
            "Photos are stored privately: only you and the HaloHaul operator can open them, through links that expire.",
            "Gambar disimpan secara peribadi: hanya anda dan pengendali HaloHaul boleh membukanya, melalui pautan yang tamat tempoh.",
          )}
        </li>
        <li>
          {t(
            "Location and camera details are removed from photos when you upload them.",
            "Butiran lokasi dan kamera dibuang daripada gambar semasa anda memuat naiknya.",
          )}
        </li>
        <li>
          {t(
            "The admin area needs two-factor sign-in, and only the operator has access.",
            "Bahagian admin memerlukan log masuk dua faktor, dan hanya pengendali yang mempunyai akses.",
          )}
        </li>
        <li>
          {t(
            "If a data breach affects your personal data, we'll tell you and the Personal Data Protection Commissioner as the law requires.",
            "Jika berlaku pelanggaran data yang menjejaskan data peribadi anda, kami akan memaklumkan anda dan Pesuruhjaya Perlindungan Data Peribadi seperti yang dikehendaki oleh undang-undang.",
          )}
        </li>
      </ul>
    ),
  },
  {
    id: "retention",
    title: t("How long we keep it", "Berapa lama kami menyimpannya"),
    body: (
      <ul>
        <li>{t("Order and payment records: 7 years, for accounting and tax.", "Rekod pesanan dan bayaran: 7 tahun, untuk perakaunan dan cukai.")}</li>
        <li>{t("Saved measurements: until you remove them in your account.", "Ukuran yang disimpan: sehingga anda membuangnya dalam akaun anda.")}</li>
        <li>
          {t(
            "Items in your cart: until you submit or remove them, or 90 days after you last changed them.",
            "Barang dalam troli anda: sehingga anda menghantar atau membuangnya, atau 90 hari selepas kali terakhir anda mengubahnya.",
          )}
        </li>
        <li>
          {t(
            "Photos, designs and messages: as long as the order record, unless you ask us to delete your account sooner.",
            "Gambar, reka bentuk dan mesej: selama rekod pesanan disimpan, kecuali anda meminta kami memadam akaun anda lebih awal.",
          )}
        </li>
        <li>{t("Sign-in sessions: until they expire or you sign out.", "Sesi log masuk: sehingga tamat tempoh atau anda log keluar.")}</li>
      </ul>
    ),
  },
  {
    id: "rights",
    title: t("Your rights", "Hak anda"),
    body: (
      <>
        <ul>
          <li>
            <strong>{t("See your data:", "Lihat data anda:")}</strong>{" "}
            {t("most of it is in your account; ask us for a copy of the rest.", "kebanyakannya ada dalam akaun anda; minta salinan selebihnya daripada kami.")}
          </li>
          <li>
            <strong>{t("Correct it:", "Betulkan:")}</strong> {t("edit your details in your account, or ask us.", "ubah butiran anda dalam akaun anda, atau minta kami.")}
          </li>
          <li>
            <strong>{t("Remove measurements:", "Buang ukuran:")}</strong> {t("any time, in your account.", "bila-bila masa, dalam akaun anda.")}
          </li>
          <li>
            <strong>{t("Delete your account:", "Padam akaun anda:")}</strong>{" "}
            {t(
              "ask us and we'll delete your personal data and photos. Order records we must keep for accounting are anonymised instead.",
              "minta kami dan kami akan memadam data peribadi dan gambar anda. Rekod pesanan yang wajib kami simpan untuk perakaunan akan dijadikan tanpa nama.",
            )}
          </li>
          <li>
            <strong>{t("Withdraw consent or limit how we use your data:", "Tarik balik persetujuan atau hadkan cara kami menggunakan data anda:")}</strong>{" "}
            {t("ask us; we may then be unable to complete open orders.", "minta kami; kami mungkin tidak dapat menyiapkan pesanan yang masih berjalan.")}
          </li>
        </ul>
        <p>
          {t(
            "We reply to requests within 21 days. If you're unhappy with how we handle your data, you can complain to the Personal Data Protection Commissioner (Jabatan Perlindungan Data Peribadi).",
            "Kami membalas permintaan dalam masa 21 hari. Jika anda tidak berpuas hati dengan cara kami mengendalikan data anda, anda boleh membuat aduan kepada Pesuruhjaya Perlindungan Data Peribadi (Jabatan Perlindungan Data Peribadi).",
          )}
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: t("Cookies", "Kuki"),
    body: (
      <p>
        {t(
          "We use essential cookies to keep you signed in and to remember the language you chose. Your browser also remembers small preferences on your device, such as day or night mode. There are no advertising or tracking cookies.",
          "Kami menggunakan kuki penting untuk memastikan anda kekal log masuk dan untuk mengingati bahasa yang anda pilih. Pelayar anda juga mengingati pilihan kecil pada peranti anda, seperti mod siang atau malam. Tiada kuki iklan atau penjejakan.",
        )}
      </p>
    ),
  },
  {
    id: "changes",
    title: t("Changes to this policy", "Perubahan pada dasar ini"),
    body: (
      <p>
        {t(
          "We may update this policy; the date at the top shows the latest version, and we'll tell you about important changes. See also our",
          "Kami mungkin mengemas kini dasar ini; tarikh di bahagian atas menunjukkan versi terkini, dan kami akan memaklumkan anda tentang perubahan penting. Lihat juga",
        )}{" "}
        <Link href="/terms">{t("Terms & Conditions", "Terma & Syarat")}</Link>
        {t(".", " kami.")}
      </p>
    ),
  },
];

export default async function PrivacyPage() {
  const [t, business] = await Promise.all([getT(), loadBusiness()]);
  return (
    <LegalPage
      title={t("Privacy Policy", "Dasar Privasi")}
      lede={t(
        "What personal data HaloHaul collects, why, and your rights under Malaysia's Personal Data Protection Act 2010.",
        "Data peribadi yang dikumpul oleh HaloHaul, sebabnya, dan hak anda di bawah Akta Perlindungan Data Peribadi 2010 Malaysia.",
      )}
      updated={t("4 December 2026", "4 Disember 2026")}
      notice={t(
        null,
        "Ini terjemahan Bahasa Melayu bagi dasar privasi kami. Jika terdapat sebarang perbezaan antara versi Bahasa Inggeris dan Bahasa Melayu, versi Bahasa Inggeris akan diguna pakai.",
      )}
      sections={sections(t, business)}
    />
  );
}
