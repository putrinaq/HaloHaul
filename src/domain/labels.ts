import type { BatchShippingMode, OrderStatus, PathType, Platform, ShippingMode } from "./enums";

export const PLATFORM_LABELS: Record<Platform, string> = {
  taobao: "Taobao",
  pdd: "Pinduoduo",
  weidian: "Weidian",
  "1688": "1688",
  xianyu: "Xianyu",
  meituan: "Meituan",
  jd: "JD",
  dewu: "Dewu",
  rednote: "RedNote",
  douyin: "Douyin",
  other: "Other",
};

export const PATH_LABELS: Record<PathType, string> = {
  url: "Link",
  reverse_search: "Photo search",
  consultation: "Consultation",
  digital: "Digital",
  custom: "Custom-made",
};

export const SHIPPING_MODE_LABELS: Record<ShippingMode, string> = {
  air: "Air",
  air_sensitive: "Air (sensitive goods)",
  sea: "Sea",
  pdd_direct: "PDD direct-ship",
  none: "No shipping",
};

export const BATCH_MODE_LABELS: Record<BatchShippingMode, string> = {
  air: "Air Consolidation",
  air_sensitive: "Air (Sensitive) Consolidation",
  sea: "Sea Consolidation",
};

/** Operational names for the admin (the student wording below is friendlier). */
export const ADMIN_STATUS_LABELS: Record<OrderStatus, string> = {
  submitted: "New",
  needs_info: "Needs info",
  sourcing: "Sourcing",
  quote_sent: "Quote sent",
  awaiting_payment: "Awaiting payment",
  paid: "Paid",
  order_submitted: "Order submitted",
  at_warehouse: "At warehouse",
  qc_review: "QC review",
  ready_to_consolidate: "Ready to consolidate",
  consolidated: "Consolidated",
  shipped: "Shipped",
  arrived_my: "Arrived in MY",
  ready_for_pickup: "Ready for pickup",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

/** Path tags on admin cards. */
export const ADMIN_PATH_LABELS: Record<PathType, string> = {
  url: "URL",
  reverse_search: "Reverse Search",
  consultation: "Consultation",
  digital: "Digital",
  custom: "Custom-made",
};

/** Student-facing wording for each status. */
export const STATUS_LABELS: Record<OrderStatus, { title: string; detail: string }> = {
  submitted: { title: "Submitted", detail: "We've got your request and will review it shortly." },
  needs_info: { title: "We need more info", detail: "We've asked you a question about this order." },
  sourcing: { title: "Finding the best option", detail: "We're checking sellers, prices and stock." },
  quote_sent: { title: "Quote ready", detail: "Review the breakdown and accept to continue." },
  awaiting_payment: { title: "Awaiting payment", detail: "Pay to lock in this quote." },
  paid: { title: "Paid", detail: "Payment confirmed. We'll buy it from the seller next." },
  order_submitted: { title: "Bought from seller", detail: "The seller is preparing your item." },
  at_warehouse: { title: "At the China warehouse", detail: "Your item reached the forwarder's warehouse." },
  qc_review: { title: "Quality check", detail: "We're checking the item before it ships." },
  ready_to_consolidate: { title: "Ready to ship", detail: "Waiting for the next batch cutoff." },
  consolidated: { title: "Packed in a batch", detail: "Your item is packed with the rest of the batch." },
  shipped: { title: "On the way to Malaysia", detail: "The batch has left China." },
  arrived_my: { title: "Arrived in Malaysia", detail: "Your item is in Malaysia and being sorted." },
  ready_for_pickup: { title: "Ready for pickup", detail: "Collect it at the campus pickup point." },
  completed: { title: "Collected", detail: "Enjoy! Thanks for using HaloHaul." },
  rejected: { title: "Not possible", detail: "We couldn't complete this order. See the note for why." },
  cancelled: { title: "Cancelled", detail: "This order was cancelled." },
};

// ---- Bahasa Melayu ---------------------------------------------------------------
// The student-facing labels above, in BM. The admin stays in English.

const PATH_LABELS_MS: Record<PathType, string> = {
  url: "Pautan",
  reverse_search: "Cari guna gambar",
  consultation: "Konsultasi",
  digital: "Digital",
  custom: "Tempahan khas",
};

const SHIPPING_MODE_LABELS_MS: Record<ShippingMode, string> = {
  air: "Udara",
  air_sensitive: "Udara (barang sensitif)",
  sea: "Laut",
  pdd_direct: "Hantar terus PDD",
  none: "Tiada penghantaran",
};

const BATCH_MODE_LABELS_MS: Record<BatchShippingMode, string> = {
  air: "Gabungan Udara",
  air_sensitive: "Gabungan Udara (Sensitif)",
  sea: "Gabungan Laut",
};

const STATUS_LABELS_MS: Record<OrderStatus, { title: string; detail: string }> = {
  submitted: { title: "Dihantar", detail: "Kami dah terima permintaan anda dan akan menyemaknya tidak lama lagi." },
  needs_info: { title: "Kami perlukan maklumat lanjut", detail: "Kami ada soalan untuk anda tentang pesanan ini." },
  sourcing: { title: "Mencari pilihan terbaik", detail: "Kami sedang menyemak penjual, harga dan stok." },
  quote_sent: { title: "Sebut harga sedia", detail: "Semak pecahan harga dan terima untuk teruskan." },
  awaiting_payment: { title: "Menunggu bayaran", detail: "Bayar untuk mengunci sebut harga ini." },
  paid: { title: "Dibayar", detail: "Bayaran disahkan. Kami akan belikan daripada penjual seterusnya." },
  order_submitted: { title: "Dibeli daripada penjual", detail: "Penjual sedang menyediakan barang anda." },
  at_warehouse: { title: "Di gudang China", detail: "Barang anda sudah sampai di gudang forwarder." },
  qc_review: { title: "Pemeriksaan kualiti", detail: "Kami sedang memeriksa barang sebelum dihantar." },
  ready_to_consolidate: { title: "Sedia untuk dihantar", detail: "Menunggu tarikh tutup batch seterusnya." },
  consolidated: { title: "Dibungkus dalam batch", detail: "Barang anda dibungkus bersama batch yang lain." },
  shipped: { title: "Dalam perjalanan ke Malaysia", detail: "Batch ini sudah bertolak dari China." },
  arrived_my: { title: "Sampai di Malaysia", detail: "Barang anda sudah di Malaysia dan sedang diasingkan." },
  ready_for_pickup: { title: "Sedia untuk diambil", detail: "Ambil di tempat pengambilan kampus." },
  completed: { title: "Sudah diambil", detail: "Selamat menikmati! Terima kasih kerana menggunakan HaloHaul." },
  rejected: { title: "Tidak dapat diteruskan", detail: "Kami tak dapat menyiapkan pesanan ini. Lihat nota untuk sebabnya." },
  cancelled: { title: "Dibatalkan", detail: "Pesanan ini telah dibatalkan." },
};

/** The student-facing labels in the reader's language. */
export function siteLabels(locale: "en" | "ms") {
  const ms = locale === "ms";
  return {
    path: ms ? PATH_LABELS_MS : PATH_LABELS,
    shippingMode: ms ? SHIPPING_MODE_LABELS_MS : SHIPPING_MODE_LABELS,
    batchMode: ms ? BATCH_MODE_LABELS_MS : BATCH_MODE_LABELS,
    status: ms ? STATUS_LABELS_MS : STATUS_LABELS,
    platform: ms ? { ...PLATFORM_LABELS, other: "Lain-lain" } : PLATFORM_LABELS,
  };
}
