import { trCatalog } from "./catalog";
import type { Locale } from "./locale";

// Messages the student sees that are written in shared code (validation in
// src/domain, errors thrown by src/server). They stay English at the source,
// which keeps tests and logs readable, and are translated where they're shown:
// by the Server Actions before they return, and by forms for checks that run
// in the browser. A message missing here shows in English.

const EXACT: Record<string, string> = {
  // Order form (domain/orderInput.ts)
  "Tell us the colour, size or version (write “any” if it doesn't matter)": "Beritahu warna, saiz atau versi (tulis “apa-apa” jika tak kisah)",
  "For more than 99, leave a remark and we'll quote in bulk": "Untuk lebih daripada 99, tinggalkan catatan dan kami beri sebut harga pukal",
  "Choose how you'd like to start": "Pilih cara anda mahu bermula",
  "Tell us what the item is, e.g. “Canvas sneakers”": "Beritahu apa barangnya, cth. “Kasut kanvas”",
  "Keep the item name under 120 characters": "Nama barang mestilah kurang daripada 120 aksara",
  "Quantity must be a number": "Kuantiti mestilah nombor",
  "Quantity must be a whole number": "Kuantiti mestilah nombor bulat",
  "Quantity must be at least 1": "Kuantiti sekurang-kurangnya 1",
  "Choose a category": "Pilih kategori",
  "Keep the option under 200 characters": "Pilihan mestilah kurang daripada 200 aksara",
  "Choose a shipping option": "Pilih cara penghantaran",
  "Keep remarks under 2,000 characters": "Catatan mestilah kurang daripada 2,000 aksara",
  "Enter your name": "Masukkan nama anda",
  "Enter your WhatsApp number": "Masukkan nombor WhatsApp anda",
  "Please accept the terms to submit": "Sila terima terma untuk menghantar",
  "Please accept the terms to submit.": "Sila terima terma untuk menghantar.",
  "Paste the product link": "Tampal pautan produk",
  "Start a “Custom-made” order for this": "Mulakan pesanan “Tempahan khas” untuk ini",
  "Choose what we should make": "Pilih apa yang perlu kami buat",
  "Add at least one photo or screenshot of the item": "Tambah sekurang-kurangnya satu gambar atau tangkapan skrin barang itu",
  "Upload your design: the image the maker should print or copy": "Muat naik reka bentuk anda: imej yang perlu dicetak atau ditiru oleh pembuat",
  "Tell us whether secondhand is OK": "Beritahu sama ada barang terpakai boleh diterima",
  "Describe what you need (and your budget) so we can research it": "Terangkan apa yang anda perlukan (dan bajet anda) supaya kami boleh mengkajinya",
  "This category can't be shipped from this platform": "Kategori ini tak boleh dihantar dari platform ini",
  "Choose one of the shipping options shown": "Pilih salah satu cara penghantaran yang ditunjuk",
  "Enter a Malaysian mobile number, e.g. 012-345 6789": "Masukkan nombor telefon bimbit Malaysia, cth. 012-345 6789",
  "Incomplete order": "Pesanan belum lengkap",
  "Delivered by email": "Dihantar melalui e-mel",
  "Delivery time set by PDD. No forwarder shipping to pay.": "Masa penghantaran ditentukan oleh PDD. Tiada caj penghantaran forwarder.",
  "For batteries, liquids, perfume, cosmetics with alcohol and magnets.": "Untuk bateri, cecair, minyak wangi, kosmetik beralkohol dan magnet.",
  "Next batch not scheduled yet.": "Batch seterusnya belum dijadualkan.",

  // Links (domain/links.ts)
  "Paste the link (it starts with https://).": "Tampal pautan (ia bermula dengan https://).",
  "That link is too long.": "Pautan itu terlalu panjang.",
  "That doesn't look like a valid link.": "Itu nampaknya bukan pautan yang sah.",
  "Only web links (https://) are supported.": "Hanya pautan web (https://) disokong.",
  "Paste the link": "Tampal pautan",
  "Paste the product link (it starts with https://).": "Tampal pautan produk (ia bermula dengan https://).",

  // Names, emails, passwords (domain/sanitize.ts)
  "Enter your name (at least 2 letters).": "Masukkan nama anda (sekurang-kurangnya 2 huruf).",
  "Use letters only, plus spaces, apostrophes or hyphens.": "Guna huruf sahaja, serta jarak, apostrof atau sempang.",
  "Enter your email address.": "Masukkan alamat e-mel anda.",
  "That doesn't look like an email address.": "Itu nampaknya bukan alamat e-mel.",
  "Enter your password.": "Masukkan kata laluan anda.",
  "Your password contains an unsupported character.": "Kata laluan anda mengandungi aksara yang tidak disokong.",

  // Order operations (server/orders/*)
  "Options can't be chosen right now.": "Pilihan tak boleh dipilih sekarang.",
  "That option isn't available any more.": "Pilihan itu sudah tiada.",
  "There's no quote to accept right now.": "Tiada sebut harga untuk diterima sekarang.",
  "This quote has expired. Message us and we'll send a fresh one.": "Sebut harga ini sudah tamat tempoh. Mesej kami dan kami akan hantar yang baharu.",
  "There's no quote to decline right now.": "Tiada sebut harga untuk ditolak sekarang.",
  "Upload the screenshot again.": "Muat naik tangkapan skrin sekali lagi.",
  "There's no fee to pay on this order.": "Tiada caj untuk dibayar bagi pesanan ini.",
  "This order isn't waiting for payment.": "Pesanan ini tidak menunggu bayaran.",
  "Nothing is owed on this order.": "Tiada baki tertunggak bagi pesanan ini.",
  "We already have a proof for this — we'll check it soon.": "Kami sudah ada bukti bayaran untuk ini — kami akan semak tidak lama lagi.",
  "We're not waiting on an answer for this order.": "Kami tidak menunggu jawapan bagi pesanan ini.",
  "This order can't be cancelled any more: it's been bought.": "Pesanan ini tak boleh dibatalkan lagi: barangnya sudah dibeli.",
  "One of the photos couldn't be found. Upload it again.": "Salah satu gambar tidak dijumpai. Muat naik sekali lagi.",
  "This category was just updated. Check the form and try again.": "Kategori ini baru dikemas kini. Semak borang dan cuba lagi.",
  "That order wasn't found.": "Pesanan itu tidak dijumpai.",
  "That order no longer exists.": "Pesanan itu sudah tiada.",

  // Cart (server/drafts.ts)
  "That order couldn't be saved. Try again.": "Pesanan itu tak dapat disimpan. Cuba lagi.",
  "That item is no longer in your cart.": "Barang itu sudah tiada dalam troli anda.",

  // Uploads (server/uploads.ts, lib/uploadImage.ts, api/uploads)
  "Upload a JPEG, PNG or WebP image.": "Muat naik imej JPEG, PNG atau WebP.",
  "That file is empty.": "Fail itu kosong.",
  "That file isn't a readable image.": "Fail itu bukan imej yang boleh dibaca.",
  "That image couldn't be processed. Try a different photo.": "Imej itu tak dapat diproses. Cuba gambar lain.",
  "That image couldn't be processed. Try a different file.": "Imej itu tak dapat diproses. Cuba fail lain.",
  "Upload not found. Try again.": "Muat naik tidak dijumpai. Cuba lagi.",
  "Upload failed": "Muat naik gagal",
  "We couldn't reach our photo storage. Check your connection and try again.": "Kami tak dapat menghubungi storan gambar. Semak sambungan anda dan cuba lagi.",
  "Upload failed. Check your connection and try again.": "Muat naik gagal. Semak sambungan anda dan cuba lagi.",
  "Please sign in again.": "Sila log masuk semula.",
  "Too many uploads. Try again shortly.": "Terlalu banyak muat naik. Cuba lagi sebentar nanti.",
  "Photo uploads aren't configured yet.": "Muat naik gambar belum disediakan.",
  "Invalid request.": "Permintaan tidak sah.",

  // Online payment (server/stripe.ts)
  "Online payment isn't available right now. Please pay by DuitNow.": "Bayaran dalam talian tiada buat masa ini. Sila bayar melalui DuitNow.",
  "There's nothing to pay here right now. Refresh the page.": "Tiada apa untuk dibayar di sini sekarang. Muat semula halaman.",
  "We're already checking a payment proof for this. You'll see the update here.": "Kami sedang menyemak bukti bayaran untuk ini. Anda akan nampak kemas kininya di sini.",
  "We couldn't open the payment page. Try again in a moment, or pay by DuitNow.": "Kami tak dapat membuka halaman bayaran. Cuba lagi sebentar, atau bayar melalui DuitNow.",

  // What's due on an order (domain/paymentDue.ts)
  "Pay the search fee to start": "Bayar caj carian untuk mula",
  "Pay for your order": "Bayar pesanan anda",
  "Pay the shipping balance": "Bayar baki caj penghantaran",

  // Order page (client-side checks)
  "Something went wrong. Check your connection and try again.": "Ada masalah. Semak sambungan anda dan cuba lagi.",
  "Add a screenshot of the payment.": "Tambah tangkapan skrin bayaran.",
  "Enter the amount you paid.": "Masukkan jumlah yang anda bayar.",

  // Signing in (sign-in/SignInForm.tsx)
  "Too many attempts. Give it a minute, then try again.": "Terlalu banyak cubaan. Tunggu seminit, kemudian cuba lagi.",
  "That email and password don't match.": "E-mel dan kata laluan itu tidak sepadan.",
  "There's already an account with that email. Sign in instead.": "Sudah ada akaun dengan e-mel itu. Log masuk sahaja.",
  "We couldn't sign you in. Try again.": "Kami tak dapat log masuk anda. Cuba lagi.",
  "We couldn't create your account. Try again.": "Kami tak dapat membuat akaun anda. Cuba lagi.",

  // Picking images (lib/useImageDrop.ts)
  "Only JPEG, PNG or WebP images.": "Hanya imej JPEG, PNG atau WebP.",
  "Some files were skipped: only JPEG, PNG or WebP images.": "Sesetengah fail dilangkau: hanya imej JPEG, PNG atau WebP.",

  // Category list (components/category/categoryApiClient.ts)
  "You seem to be offline. Check your connection and try again.": "Anda nampaknya di luar talian. Semak sambungan anda dan cuba lagi.",
  "Couldn't load categories. Try again.": "Tak dapat memuatkan kategori. Cuba lagi.",
  "Something went wrong.": "Ada masalah.",

  // Server Actions
  "Sign in again, or wait a moment and retry.": "Log masuk semula, atau tunggu sebentar dan cuba lagi.",
  "Check the highlighted fields.": "Semak ruangan yang ditanda.",
  "Add your name first, then save measurements.": "Masukkan nama anda dahulu, kemudian simpan ukuran.",
  "Your session expired. Sign in again.": "Sesi anda sudah tamat. Log masuk semula.",
  "That's a lot of saves at once. Try again in a minute.": "Banyak sangat simpanan serentak. Cuba lagi dalam seminit.",
  "Something needs fixing. Open it to check.": "Ada yang perlu dibetulkan. Buka untuk semak.",
  "Your session expired. Sign in again to submit.": "Sesi anda sudah tamat. Log masuk semula untuk menghantar.",
  "Sign in again to continue.": "Log masuk semula untuk teruskan.",
  "That's a lot of changes. Give it a few minutes.": "Banyak sangat perubahan. Tunggu beberapa minit.",
  "That didn't look right.": "Ada yang tak kena.",
  "Enter the amount you paid": "Masukkan jumlah yang anda bayar",
  "Write a reply": "Tulis balasan",
};

const PATTERNS: Array<[RegExp, (m: RegExpExecArray) => string]> = [
  [/^For more than ([\d,]+), leave a remark and we'll quote in bulk$/, (m) => `Untuk lebih daripada ${m[1]}, tinggalkan catatan dan kami beri sebut harga pukal`],
  [/^Up to (\d+) photos(\.?)$/, (m) => `Sehingga ${m[1]} gambar${m[2]}`],
  [/^Keep your name under (\d+) characters\.$/, (m) => `Nama anda mestilah kurang daripada ${m[1]} aksara.`],
  [/^Use at most (\d+) characters\.$/, (m) => `Guna paling banyak ${m[1]} aksara.`],
  [/^Use at least (\d+) characters\.$/, (m) => `Guna sekurang-kurangnya ${m[1]} aksara.`],
  [/^Your cart is full \((\d+) items\)\. Submit or remove some first\.$/, (m) => `Troli anda penuh (${m[1]} barang). Hantar atau buang sebahagian dahulu.`],
  [/^Card payments start at (.+)\. Please pay this by DuitNow\.$/, (m) => `Bayaran kad bermula dari ${m[1]}. Sila bayar ini melalui DuitNow.`],
  [/^Choose between 1 and (\d+) items\.$/, (m) => `Pilih antara 1 hingga ${m[1]} barang.`],
  [/^Too many orders at once\. Try again in (\d+) min\.$/, (m) => `Terlalu banyak pesanan serentak. Cuba lagi dalam ${m[1]} minit.`],
  [/^You've sent several requests in a short time\. Try again in (\d+) min\.$/, (m) => `Anda telah menghantar beberapa permintaan dalam masa singkat. Cuba lagi dalam ${m[1]} minit.`],
  [
    /^We buy from (.+)\. Seen it somewhere else\? Choose "I have a photo" and paste the link there: we'll find it for you\.$/,
    (m) => `Kami beli dari ${m[1]}. Jumpa di tempat lain? Pilih "Saya ada gambar" dan tampal pautan di situ: kami akan carikan untuk anda.`,
  ],
  [
    /^That (.+) link points to a post, not a product page, so we've switched this to a photo search: we'll find the item from the post for you\. The (.+) search fee is credited toward your order if you go ahead\.$/,
    (m) =>
      `Pautan ${m[1]} itu menuju ke post, bukan halaman produk, jadi kami tukar kepada cari guna gambar: kami akan cari barang daripada post itu untuk anda. Caj carian ${m[2]} akan dikreditkan ke pesanan anda jika anda teruskan.`,
  ],
  // Category fields (domain/categorySchema.ts); the field's name is translated too.
  [/^(.+) must be a number$/, (m) => `${field(m[1])} mestilah nombor`],
  [/^(.+) must be between (.+) and (.+)$/, (m) => `${field(m[1])} mestilah antara ${m[2]} dan ${m[3]}`],
  [/^(.+) must be in steps of (.+)$/, (m) => `${field(m[1])} mestilah dalam langkah ${m[2]}`],
  [/^(.+) must be at most (\d+) characters$/, (m) => `${field(m[1])} mestilah paling banyak ${m[2]} aksara`],
  [/^(.+) must be a valid email$/, (m) => `${field(m[1])} mestilah e-mel yang sah`],
  [/^(.+) must be larger than (.+)$/, (m) => `${field(m[1])} mestilah lebih besar daripada ${field(m[2]).toLowerCase()}`],
  [/^(.+) is required$/, (m) => `${field(m[1])} diperlukan`],
  [/^Please tick “(.+)”$/, (m) => `Sila tandakan “${field(m[1])}”`],
  [/^Choose a valid (.+)$/, (m) => `Pilih ${field(m[1]).toLowerCase()} yang sah`],
  [/^Choose valid options for (.+)$/, (m) => `Pilih pilihan yang sah untuk ${field(m[1]).toLowerCase()}`],
  [/^Choose at most (\d+) for (.+)$/, (m) => `Pilih paling banyak ${m[1]} untuk ${field(m[2]).toLowerCase()}`],
];

/** A category field's name (from the catalog), in BM where we have it. */
function field(name: string): string {
  return trCatalog(name, "ms");
}

/** The message in the reader's language (unchanged for English or unknown messages). */
export function trMessage(message: string, locale: Locale): string {
  if (locale !== "ms") return message;
  const exact = EXACT[message];
  if (exact) return exact;
  for (const [re, make] of PATTERNS) {
    const m = re.exec(message);
    if (m) return make(m);
  }
  return message;
}

/** Translates an action result's `error`, `formError` and `fieldErrors` in place of the English ones. */
export function trResult<R>(result: R, locale: Locale): R {
  if (locale !== "ms" || !result || typeof result !== "object") return result;
  const r = { ...(result as Record<string, unknown>) };
  if (typeof r.error === "string") r.error = trMessage(r.error, locale);
  if (typeof r.formError === "string") r.formError = trMessage(r.formError, locale);
  if (r.fieldErrors && typeof r.fieldErrors === "object") {
    r.fieldErrors = Object.fromEntries(
      Object.entries(r.fieldErrors as Record<string, unknown>).map(([k, v]) => [k, typeof v === "string" ? trMessage(v, locale) : v]),
    );
  }
  return r as R;
}
