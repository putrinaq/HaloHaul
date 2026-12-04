"use client";

import { Check, ChevronDown, ImagePlus, Lock, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import type { PaymentPurpose } from "@/domain/enums";
import { formatCny, formatMyr } from "@/domain/money";
import { useLocale, useT } from "@/i18n/client";
import { trMessage } from "@/i18n/messages";
import { IMAGE_ACCEPT, pickImages, useImageDrop } from "@/lib/useImageDrop";
import { cn } from "@/lib/utils";
import {
  acceptQuoteAction,
  cancelAction,
  chooseOptionAction,
  declineQuoteAction,
  payOnlineAction,
  replyAction,
  submitProofAction,
  type StudentResult,
} from "./actions";

function useRun() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (call: () => Promise<StudentResult>, after?: () => void) => {
    setError(null);
    start(async () => {
      try {
        const r = await call();
        if (r.ok) {
          after?.();
          router.refresh();
        } else setError(r.error);
      } catch {
        setError("Something went wrong. Check your connection and try again.");
      }
    });
  };
  return { pending, error, run };
}

/** Errors from the server and from uploads, in the reader's language. */
function Err({ message }: { message: string | null }) {
  const locale = useLocale();
  return message ? (
    <p role="alert" className="text-sm text-destructive">
      {trMessage(message, locale)}
    </p>
  ) : null;
}

export interface StudentOption {
  id: string;
  title: string;
  url: string;
  priceFen: number;
  sellerNote: string | null;
  photoUrl: string | null;
  isRecommended: boolean;
  isSelected: boolean;
}

/** Sourcing options to choose from; the pick can change until the quote arrives. */
export function OptionPicker({ orderId, options }: { orderId: number; options: StudentOption[] }) {
  const { pending, error, run } = useRun();
  const t = useT();
  return (
    <section className="space-y-4 rounded-2xl bg-card p-5">
      <div>
        <h2 className="font-medium">{t("Choose an option", "Pilih satu pilihan")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("We found these. Pick one and we'll send a full quote for it.", "Kami jumpa yang ini. Pilih satu dan kami akan hantar sebut harga penuh untuknya.")}
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {options.map((o) => (
          <li key={o.id} className={cn("flex flex-col rounded-2xl border p-3", o.isSelected ? "border-white bg-white/5" : "border-white/12")}>
            {o.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- short-lived presigned URL
              <img src={o.photoUrl} alt="" className="aspect-square w-full rounded-xl object-cover" />
            ) : null}
            <p className="mt-3 flex flex-wrap items-center gap-2 font-medium">
              {o.title}
              {o.isRecommended ? (
                <span className="inline-flex items-center gap-1 text-xs text-warning">
                  <Star className="size-3 fill-current" aria-hidden />
                  {t("Our pick", "Pilihan kami")}
                </span>
              ) : null}
            </p>
            <p className="text-sm tabular-nums">
              {formatCny(o.priceFen)} {t("each", "seunit")}
            </p>
            {o.sellerNote ? <p className="mt-1 text-sm text-muted-foreground">{o.sellerNote}</p> : null}
            <a href={o.url} target="_blank" rel="noopener noreferrer nofollow" className="mt-1 text-sm underline underline-offset-2">
              {t("View listing", "Lihat listing")}
            </a>
            <div className="mt-auto pt-3">
              {o.isSelected ? (
                <p className="flex h-11 items-center justify-center gap-2 rounded-lg bg-white/10 text-sm">
                  <Check className="size-4" aria-hidden />
                  {t("Your choice", "Pilihan anda")}
                </p>
              ) : (
                <button type="button" disabled={pending} onClick={() => run(() => chooseOptionAction({ orderId, optionId: o.id }))} className="btn-secondary w-full">
                  {t("Choose this one", "Pilih yang ini")}
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <Err message={error} />
    </section>
  );
}

/** Accept (moves to payment) or decline (cancels the order). */
export function QuoteResponse({ orderId, totalLabel, feeKept }: { orderId: number; totalLabel: string; feeKept: boolean }) {
  const { pending, error, run } = useRun();
  const [declining, setDeclining] = useState(false);
  const t = useT();
  return (
    <div className="space-y-3">
      {declining ? (
        <div className="space-y-3 rounded-xl border border-white/12 p-4 text-sm">
          <p>
            {t(
              `Decline this quote? This cancels the order${feeKept ? " (the search fee isn't refunded)" : ""}.`,
              `Tolak sebut harga ini? Pesanan akan dibatalkan${feeKept ? " (caj carian tidak dipulangkan)" : ""}.`,
            )}
          </p>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary flex-1" onClick={() => setDeclining(false)}>
              {t("Keep it", "Simpan")}
            </button>
            <button type="button" className="btn-secondary flex-1 text-destructive" disabled={pending} onClick={() => run(() => declineQuoteAction({ orderId }))}>
              {t("Decline and cancel", "Tolak dan batalkan")}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row">
          <button type="button" className="btn-primary flex-1" disabled={pending} onClick={() => run(() => acceptQuoteAction({ orderId }))}>
            {pending ? t("One moment…", "Sebentar…") : t(`Accept and pay ${totalLabel}`, `Terima dan bayar ${totalLabel}`)}
          </button>
          <button type="button" className="btn-secondary" onClick={() => setDeclining(true)}>
            {t("Decline", "Tolak")}
          </button>
        </div>
      )}
      <Err message={error} />
    </div>
  );
}

async function uploadProof(file: File): Promise<string> {
  const presign = await fetch("/api/uploads/presign", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ contentType: file.type, size: file.size }),
  });
  const p = await presign.json();
  if (!presign.ok) throw new Error(p.error ?? "Upload failed");
  const put = await fetch(p.url, { method: "PUT", headers: p.headers, body: file }).catch(() => null);
  if (!put?.ok) throw new Error("Upload failed. Check your connection and try again.");
  const fin = await fetch("/api/uploads/finalize", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ key: p.key, purpose: "payment_proof" }),
  });
  const f = await fin.json();
  if (!fin.ok) throw new Error(f.error ?? "Upload failed");
  return f.key;
}

/** Sends the student to Stripe Checkout for what's due (the server sets the amount). */
function PayOnline({ orderId, purpose, amountDueSen }: { orderId: number; purpose: PaymentPurpose; amountDueSen: number }) {
  const [pending, start] = useTransition();
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = useT();
  const go = () => {
    setError(null);
    start(async () => {
      try {
        const r = await payOnlineAction({ orderId, purpose });
        if (!r.ok) return setError(r.error);
        setLeaving(true);
        window.location.assign(r.url);
      } catch {
        setError("Something went wrong. Check your connection and try again.");
      }
    });
  };
  return (
    <div className="space-y-2">
      <button type="button" onClick={go} disabled={pending || leaving} className="btn-primary w-full">
        {pending || leaving
          ? t("Opening secure checkout…", "Membuka halaman bayaran selamat…")
          : t(`Pay ${formatMyr(amountDueSen)} online`, `Bayar ${formatMyr(amountDueSen)} dalam talian`)}
      </button>
      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
        <Lock className="size-3" aria-hidden />
        {t(
          "Card or online banking, on Stripe's secure checkout. Confirmed instantly.",
          "Kad atau perbankan dalam talian, di halaman bayaran selamat Stripe. Disahkan serta-merta.",
        )}
      </p>
      <Err message={error} />
    </div>
  );
}

/** Online checkout when it's on, then the DuitNow QR, the amount due, and the proof upload. */
export function PayPanel({
  orderId,
  purpose,
  title,
  amountDueSen,
  qrUrl,
  note,
  waiting,
  rejectedReason,
  uploadsEnabled,
  payOnline,
}: {
  orderId: number;
  purpose: PaymentPurpose;
  title: string;
  amountDueSen: number;
  qrUrl: string | null;
  note: string;
  waiting: { amountSen: number } | null;
  rejectedReason: string | null;
  uploadsEnabled: boolean;
  payOnline: boolean;
}) {
  const id = useId();
  const [amount, setAmount] = useState((amountDueSen / 100).toFixed(2));
  const [reference, setReference] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const { pending, error, run } = useRun();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const duitNowFold = useRef<HTMLDetailsElement>(null);
  const locale = useLocale();
  const t = useT();
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  function takeScreenshot(files: File[]) {
    const { images, error: skipped } = pickImages(files);
    setUploadError(images.length ? null : skipped);
    if (!images.length) return;
    setFile(images[0]);
    // Pasted or dropped while DuitNow is folded away under "Pay online": show where it went.
    if (duitNowFold.current) duitNowFold.current.open = true;
  }
  const { ref: dropZone, dragging, dropProps } = useImageDrop<HTMLLabelElement>(takeScreenshot, uploadsEnabled && !waiting && !uploading && !pending);

  async function send() {
    if (!file) return setUploadError("Add a screenshot of the payment.");
    const sen = Math.round(Number(amount) * 100);
    if (!Number.isFinite(sen) || sen <= 0) return setUploadError("Enter the amount you paid.");
    setUploadError(null);
    setUploading(true);
    let key: string;
    try {
      key = await uploadProof(file);
    } catch (e) {
      setUploading(false);
      return setUploadError((e as Error).message);
    }
    setUploading(false);
    run(() => submitProofAction({ orderId, purpose, amountSen: sen, proofKey: key, reference: reference || null }), () => setFile(null));
  }

  const duitNow = (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row">
        {qrUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- short-lived presigned URL
          <img src={qrUrl} alt={t("DuitNow QR code", "Kod QR DuitNow")} className="qr-card mx-auto w-48 rounded-xl bg-white p-2 sm:mx-0" />
        ) : null}
        <div className="flex-1 space-y-1 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">{t("Pay with DuitNow", "Bayar dengan DuitNow")}</p>
          <p className="whitespace-pre-line">{note}</p>
        </div>
      </div>
      {uploadsEnabled ? (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm">
              <span className="font-medium">{t("Amount paid (RM)", "Jumlah dibayar (RM)")}</span>
              <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="h-11 w-full rounded-lg border border-input bg-transparent px-3" />
            </label>
            <label className="space-y-1.5 text-sm">
              <span className="font-medium">{t("Reference — optional", "Rujukan — pilihan")}</span>
              <input value={reference} onChange={(e) => setReference(e.target.value)} className="h-11 w-full rounded-lg border border-input bg-transparent px-3" />
            </label>
          </div>
          <label
            ref={dropZone}
            {...dropProps}
            htmlFor={id}
            className={cn(
              "flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-2 text-sm transition-colors hover:border-white/50",
              dragging ? "border-white/60 bg-white/5" : "border-white/25",
            )}
          >
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element -- local object URL of the chosen file
              <img src={preview} alt="" className="size-10 shrink-0 rounded-md object-cover" />
            ) : (
              <ImagePlus className="size-5 shrink-0" aria-hidden />
            )}
            <span className="min-w-0 flex-1">
              {dragging ? (
                t("Drop the screenshot here", "Lepaskan tangkapan skrin di sini")
              ) : file ? (
                <>
                  <span className="block truncate">{file.name}</span>
                  <span className="text-xs text-muted-foreground">{t("Choose a different one", "Pilih yang lain")}</span>
                </>
              ) : (
                <>
                  {t("Add the payment screenshot", "Tambah tangkapan skrin bayaran")}
                  <span className="hidden text-xs text-muted-foreground pointer-fine:block">
                    {t("or drag it here, or paste it", "atau seret ke sini, atau tampal")}
                  </span>
                </>
              )}
            </span>
          </label>
          <input id={id} type="file" accept={IMAGE_ACCEPT} className="sr-only" onChange={(e) => takeScreenshot([...(e.target.files ?? [])])} />
          <button type="button" onClick={send} disabled={pending || uploading} className={payOnline ? "btn-secondary w-full" : "btn-primary w-full"}>
            {uploading ? t("Uploading…", "Memuat naik…") : pending ? t("Sending…", "Menghantar…") : t("Send proof of payment", "Hantar bukti bayaran")}
          </button>
          <Err message={uploadError ?? error} />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {t(
            "Send the screenshot to us on WhatsApp — uploads aren't switched on yet.",
            "Hantar tangkapan skrin kepada kami di WhatsApp — muat naik belum dibuka lagi.",
          )}
        </p>
      )}
    </div>
  );

  return (
    <section className="space-y-4 rounded-2xl border border-brand/30 bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-medium">{trMessage(title, locale)}</h2>
        <p className="text-2xl font-medium tabular-nums">{formatMyr(amountDueSen)}</p>
      </div>
      {waiting ? (
        <p className="rounded-xl bg-white/5 p-3 text-sm">
          {t(
            `Thanks! We got your proof for ${formatMyr(waiting.amountSen)} and we're checking it. You'll see the update here.`,
            `Terima kasih! Kami sudah terima bukti bayaran ${formatMyr(waiting.amountSen)} dan sedang menyemaknya. Anda akan nampak kemas kininya di sini.`,
          )}
        </p>
      ) : (
        <>
          {rejectedReason ? (
            <p className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {t(
                `Your last proof couldn't be accepted: ${rejectedReason}. Please send a new one${payOnline ? ", or pay online" : ""}.`,
                `Bukti bayaran terakhir anda tak dapat diterima: ${rejectedReason}. Sila hantar yang baharu${payOnline ? ", atau bayar dalam talian" : ""}.`,
              )}
            </p>
          ) : null}
          {payOnline ? (
            <>
              <PayOnline orderId={orderId} purpose={purpose} amountDueSen={amountDueSen} />
              <details ref={duitNowFold} className="group rounded-xl border border-white/12 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-4 text-sm">
                  {t("Pay by DuitNow transfer instead", "Bayar melalui pindahan DuitNow")}
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <div className="border-t border-white/12 p-4">{duitNow}</div>
              </details>
            </>
          ) : (
            duitNow
          )}
        </>
      )}
    </section>
  );
}

export function ReplyForm({ orderId, question }: { orderId: number; question: string | null }) {
  const id = useId();
  const [reply, setReply] = useState("");
  const { pending, error, run } = useRun();
  const t = useT();
  return (
    <section className="space-y-3 rounded-2xl border border-warning/30 bg-card p-5">
      <h2 className="font-medium">{t("We need a little more info", "Kami perlukan sedikit maklumat lagi")}</h2>
      {question ? <p className="rounded-xl bg-white/5 p-3 text-sm whitespace-pre-line">{question}</p> : null}
      <label htmlFor={id} className="text-sm font-medium">
        {t("Your reply", "Balasan anda")}
      </label>
      <textarea id={id} rows={4} value={reply} onChange={(e) => setReply(e.target.value)} className="w-full rounded-lg border border-input bg-transparent p-3 text-base" />
      <button type="button" className="btn-primary w-full sm:w-auto" disabled={pending} onClick={() => run(() => replyAction({ orderId, reply }), () => setReply(""))}>
        {pending ? t("Sending…", "Menghantar…") : t("Send reply", "Hantar balasan")}
      </button>
      <Err message={error} />
    </section>
  );
}

export function CancelOrder({ orderId, paid }: { orderId: number; paid: boolean }) {
  const [confirming, setConfirming] = useState(false);
  const { pending, error, run } = useRun();
  const t = useT();
  if (!confirming) {
    return (
      <button type="button" className="text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground" onClick={() => setConfirming(true)}>
        {t("Cancel this order", "Batalkan pesanan ini")}
      </button>
    );
  }
  return (
    <div className="space-y-3 rounded-xl border border-white/12 p-4 text-sm">
      <p>
        {t("Cancel this order?", "Batalkan pesanan ini?")}
        {paid ? t(" What you paid comes back as a refund.", " Bayaran anda akan dipulangkan.") : ""}
      </p>
      <div className="flex gap-2">
        <button type="button" className="btn-secondary flex-1" onClick={() => setConfirming(false)}>
          {t("Keep it", "Simpan")}
        </button>
        <button type="button" className="btn-secondary flex-1 text-destructive" disabled={pending} onClick={() => run(() => cancelAction({ orderId, reason: null }))}>
          {t("Cancel order", "Batalkan pesanan")}
        </button>
      </div>
      <Err message={error} />
    </div>
  );
}
