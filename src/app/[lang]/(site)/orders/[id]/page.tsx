import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { QuoteBreakdown } from "@/components/order/QuoteBreakdown";
import { StatusBadge } from "@/components/order/StatusBadge";
import { Timeline } from "@/components/order/Timeline";
import { getDb } from "@/db/client";
import { describeDetails } from "@/domain/categorySchema";
import { siteLabels } from "@/domain/labels";
import { trCatalog } from "@/i18n/catalog";
import { translator, type Locale, type T } from "@/i18n/locale";
import { getLocale, getT } from "@/i18n/server";
import { fmtDate, fmtDateShort, formatMyr, orderNo } from "@/lib/format";
import { getSettings } from "@/server/data/catalog";
import { getCatalog } from "@/server/data/categories";
import { getOrderForCustomer, type CustomerOrderDetail } from "@/server/data/orders";
import { getSessionUser } from "@/server/session";
import { getPhotoStore } from "@/server/storage";
import { GET_EXPIRES_S, isAdminImageKey, ownPhotoUrl, thumbKey } from "@/server/photos";
import { needsUpfrontFee } from "@/domain/adminQueue";
import { upfrontFee } from "@/domain/fees";
import { paymentDue } from "@/domain/paymentDue";
import { MIN_CHARGE_SEN, onlinePaymentsEnabled } from "@/server/stripe";
import { isPrePayment } from "@/domain/orderStateMachine";
import { CancelOrder, OptionPicker, PayPanel, QuoteResponse, ReplyForm } from "./OrderActions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Order", "Pesanan") };
}

export default async function OrderPage({ params, searchParams }: PageProps<"/[lang]/orders/[id]">) {
  const t = await getT();
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <Link href="/orders" className="text-sm text-muted-foreground hover:text-foreground">
        ← {t("My orders", "Pesanan saya")}
      </Link>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-2xl bg-card" />}>
        <OrderDetail params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function OrderDetail({
  params,
  searchParams,
}: {
  params: PageProps<"/[lang]/orders/[id]">["params"];
  searchParams: PageProps<"/[lang]/orders/[id]">["searchParams"];
}) {
  const [{ id }, sp, locale] = await Promise.all([params, searchParams, getLocale()]);
  const t = translator(locale);
  const labels = siteLabels(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/sign-in?next=/orders/${encodeURIComponent(id)}`);

  const orderId = /^\d{1,10}$/.test(id) ? Number(id) : NaN;
  const db = getDb();
  const [detail, settings, catalog] = await Promise.all([getOrderForCustomer(db, user.id, orderId), getSettings(db), getCatalog(db)]);
  // Someone else's order looks exactly like a missing one.
  if (!detail) notFound();
  const { order, history, quote, balance, batch } = detail;

  const store = getPhotoStore();
  const photos = store
    ? (await Promise.all(order.referencePhotoKeys.map((k) => ownPhotoUrl(store, user.id, k)))).filter((u): u is string => !!u)
    : [];
  const held = order.restrictedFlag && !order.restrictedClearedAt && order.status === "submitted";
  const signed = async (key: string | null, thumb = false) =>
    store && key && isAdminImageKey(key) ? store.presignGet(thumb ? thumbKey(key) : key, GET_EXPIRES_S) : null;

  // What the student can do right now.
  const question = order.status === "needs_info" ? (history.findLast((h) => h.toStatus === "needs_info")?.note ?? null) : null;
  const showOptions = order.status === "sourcing" && detail.options.length > 0;
  const options = showOptions
    ? await Promise.all(detail.options.map(async (o) => ({ ...o, photoUrl: await signed(o.photoKey, true) })))
    : [];
  const pay = paymentDue(order, balance.owedSen, upfrontFee(order.pathType, settings)?.amountSen ?? null);
  const ofPurpose = pay ? detail.payments.filter((p) => p.purpose === pay.purpose) : [];
  const waitingProof = ofPurpose.find((p) => p.status === "pending") ?? null;
  const lastRejected = ofPurpose.find((p) => p.status === "failed");
  const qrUrl = pay ? await signed(settings.store.duitnowQrKey) : null;
  const canCancel = isPrePayment(order.status) || order.status === "paid";
  // Only the very first history row can carry the reroute note.
  const rerouteNote = history.find((h) => h.fromStatus === null && h.toStatus === "submitted" && h.note)?.note;

  return (
    <div className="mt-6 space-y-6">
      <header>
        <p className="text-sm text-muted-foreground">
          {t("Order", "Pesanan")} {orderNo(order.id)} · {fmtDateShort(order.createdAt, locale)}
        </p>
        <h1 className="display mt-1 text-4xl sm:text-5xl">{order.itemName}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <StatusBadge status={order.status} locale={locale} />
          <span className="text-sm text-muted-foreground">{labels.status[order.status].detail}</span>
        </div>
      </header>

      {sp.new ? (
        <Notice tone="success">
          {t(
            "Request received. We'll review it and send a quote — you'll get an email when it's ready.",
            "Permintaan diterima. Kami akan menyemaknya dan menghantar sebut harga — anda akan dapat e-mel bila ia sedia.",
          )}
        </Notice>
      ) : null}
      {sp.payment === "paid" ? (
        <Notice tone="success">{t("Payment received. Thank you! We'll take it from here.", "Bayaran diterima. Terima kasih! Kami uruskan selebihnya.")}</Notice>
      ) : sp.payment === "processing" && pay ? (
        <Notice>
          {t(
            "Your payment is still being confirmed. This page shows it as paid once it's through, so there's no need to pay again.",
            "Bayaran anda masih sedang disahkan. Halaman ini akan menunjukkannya sebagai dibayar sebaik sahaja selesai, jadi tak perlu bayar lagi.",
          )}
        </Notice>
      ) : null}
      {held || sp.held ? (
        <Notice tone="warning">
          {t(
            "Some items (like batteries, liquids or magnets) need a special shipping line or can't be shipped at all. We're checking this one before we quote and will be in touch.",
            "Sesetengah barang (seperti bateri, cecair atau magnet) perlukan laluan penghantaran khas atau langsung tak boleh dihantar. Kami sedang menyemak barang ini sebelum beri sebut harga dan akan menghubungi anda.",
          )}
        </Notice>
      ) : null}
      {rerouteNote ? (
        <Notice>
          {t(
            "Your link was a post rather than a product page, so we're treating this as a photo search.",
            "Pautan anda ialah post, bukan halaman produk, jadi kami anggap ini sebagai cari guna gambar.",
          )}
        </Notice>
      ) : null}
      {order.shippingBalanceDue ? (
        <Notice tone="warning">
          {t("A shipping balance is due. Your parcel is released once it's settled.", "Ada baki caj penghantaran yang perlu dibayar. Bungkusan anda dilepaskan sebaik sahaja ia dijelaskan.")}
        </Notice>
      ) : null}

      {question !== null ? <ReplyForm orderId={order.id} question={question} /> : null}
      {showOptions ? <OptionPicker orderId={order.id} options={options} /> : null}
      {order.status === "quote_sent" && quote ? (
        <section className="space-y-4">
          <QuoteBreakdown quote={quote} locale={locale} />
          <QuoteResponse orderId={order.id} totalLabel={formatMyr(quote.totalMaxSen)} feeKept={needsUpfrontFee(order)} />
        </section>
      ) : null}
      {pay ? (
        <PayPanel
          orderId={order.id}
          purpose={pay.purpose}
          title={pay.title}
          amountDueSen={pay.amountSen}
          qrUrl={qrUrl}
          note={settings.store.paymentNote}
          waiting={waitingProof ? { amountSen: waitingProof.amountSen } : null}
          rejectedReason={!waitingProof && lastRejected ? lastRejected.rejectionReason : null}
          uploadsEnabled={store !== null}
          payOnline={onlinePaymentsEnabled() && pay.amountSen >= MIN_CHARGE_SEN}
        />
      ) : null}

      <div className="grid gap-6 md:grid-cols-[1fr_18rem]">
        <div className="space-y-6">
          <Timeline status={order.status} mode={order.shippingMode} history={history} locale={locale} />
          {quote && order.status !== "quote_sent" ? <QuoteBreakdown quote={quote} locale={locale} /> : null}
          <Details
            detail={detail}
            photos={photos}
            rows={detail.category ? describeDetails(detail.category.definition, catalog.measurements, order.details) : []}
            locale={locale}
          />
          {canCancel ? <CancelOrder orderId={order.id} paid={order.status === "paid"} /> : null}
        </div>

        <aside className="space-y-4 text-sm">
          <Card title={t("Shipping", "Penghantaran")}>
            <p>{labels.shippingMode[order.shippingMode]}</p>
            {order.shippingMode === "pdd_direct" ? <p className="text-muted-foreground">{t("Delivery time set by PDD.", "Masa penghantaran ditentukan oleh PDD.")}</p> : null}
            {order.domesticFreeShipping ? (
              <p className="text-muted-foreground">
                {t(
                  "Free shipping (包邮) on this listing covers China only; international shipping still applies.",
                  "Penghantaran percuma (包邮) pada listing ini hanya meliputi China; caj penghantaran antarabangsa masih dikenakan.",
                )}
              </p>
            ) : null}
            {batch ? (
              <p className="text-muted-foreground">
                {t("Batch", "Batch")} {batch.code} · {t("cutoff", "tutup")} {fmtDate(batch.cutoffAt, "d MMM", locale)}
                {batch.pickupStartsAt ? ` · ${t("pickup from", "ambil dari")} ${fmtDate(batch.pickupStartsAt, "d MMM, h:mm a", locale)}` : ""}
              </p>
            ) : null}
            {order.shippingMode !== "none" ? (
              <p className="text-muted-foreground">
                {order.fulfilment === "lalamove" ? t("Lalamove delivery", "Penghantaran Lalamove") : `${settings.pickup.pointName} — ${settings.pickup.windowText}`}
              </p>
            ) : null}
          </Card>

          {order.trackingNumber || order.trackingNote ? (
            <Card title={t("Tracking", "Penjejakan")}>
              {order.trackingNumber ? <p className="font-mono text-xs break-all">{order.trackingNumber}</p> : null}
              {order.trackingNote ? <p className="whitespace-pre-line text-muted-foreground">{order.trackingNote}</p> : null}
            </Card>
          ) : null}

          {balance.balanceSen !== 0 ? (
            <Card title={t("Balance", "Baki")}>
              {balance.owedSen > 0 ? (
                <p>
                  {t("You owe", "Anda perlu bayar")} <strong>{formatMyr(balance.owedSen)}</strong>
                </p>
              ) : (
                <p>
                  {t("Credit", "Kredit")} <strong className="text-success">{formatMyr(balance.creditSen)}</strong>{" "}
                  {t(
                    "on your HaloHaul balance. Ask us on WhatsApp if you'd prefer a cash refund.",
                    "dalam akaun HaloHaul anda. Tanya kami di WhatsApp jika anda lebih suka bayaran balik tunai.",
                  )}
                </p>
              )}
            </Card>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

function Details({
  detail,
  photos,
  rows,
  locale,
}: {
  detail: CustomerOrderDetail;
  photos: string[];
  rows: Array<{ key: string; label: string; value: string }>;
  locale: Locale;
}) {
  const { order, category } = detail;
  const t: T = translator(locale);
  const labels = siteLabels(locale);
  const tc = (s: string) => trCatalog(s, locale);
  return (
    <section className="rounded-2xl bg-card p-5 text-sm">
      <h2 className="font-medium">{t("Your request", "Permintaan anda")}</h2>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt className="text-muted-foreground">{t("Type", "Jenis")}</dt>
        <dd>
          {labels.path[order.pathType]} · {labels.platform[order.platform]}
        </dd>
        {order.productUrl ? (
          <>
            <dt className="text-muted-foreground">{t("Link", "Pautan")}</dt>
            <dd className="truncate">
              <a href={order.productUrl} target="_blank" rel="noopener noreferrer nofollow" className="underline">
                {order.productUrl}
              </a>
            </dd>
          </>
        ) : null}
        <dt className="text-muted-foreground">{t("Quantity", "Kuantiti")}</dt>
        <dd>{order.quantity}</dd>
        {category ? (
          <>
            <dt className="text-muted-foreground">{t("Category", "Kategori")}</dt>
            <dd>{tc(category.category.name)}</dd>
          </>
        ) : null}
        {order.variantText ? (
          <>
            <dt className="text-muted-foreground">{category?.definition.option?.label ? tc(category.definition.option.label) : t("Option", "Pilihan")}</dt>
            <dd>{order.variantText}</dd>
          </>
        ) : null}
        {rows.map((r) => (
          <FragmentRow key={r.key} label={tc(r.label)} value={tc(r.value)} />
        ))}
        {order.remarks ? (
          <>
            <dt className="text-muted-foreground">{t("Remarks", "Catatan")}</dt>
            <dd className="whitespace-pre-line">{order.remarks}</dd>
          </>
        ) : null}
      </dl>
      {photos.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {photos.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element -- short-lived presigned R2 URL
            <img key={src} src={src} alt={t("Reference photo", "Gambar rujukan")} className="size-24 rounded-lg object-cover" />
          ))}
        </div>
      ) : null}
    </section>
  );
}

function FragmentRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-1 rounded-2xl bg-card p-4">
      <h2 className="font-medium">{title}</h2>
      {children}
    </section>
  );
}

function Notice({ children, tone }: { children: React.ReactNode; tone?: "success" | "warning" }) {
  return (
    <p
      role="status"
      className={
        tone === "success"
          ? "rounded-xl border border-success/30 bg-success/10 p-4 text-sm"
          : tone === "warning"
            ? "rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm"
            : "rounded-xl border border-white/15 bg-white/5 p-4 text-sm"
      }
    >
      {children}
    </p>
  );
}
