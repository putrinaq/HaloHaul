import { translator, type Locale } from "@/i18n/locale";
import { fmtDateTime, formatCny, formatMyr } from "@/lib/format";
import type { CustomerOrderDetail } from "@/server/data/orders";

/** Every line separate: item, service fee, shipping range, delivery, credit. */
export function QuoteBreakdown({ quote, locale }: { quote: NonNullable<CustomerOrderDetail["quote"]>; locale: Locale }) {
  const hasShipping = quote.shippingEstimateMaxSen > 0;
  const t = translator(locale);
  return (
    <section className="rounded-2xl bg-card p-5">
      <h2 className="font-medium">{t("Quote", "Sebut harga")}</h2>
      <dl className="mt-3 space-y-2 text-sm">
        <Row
          label={t(
            `Item (${formatCny(quote.itemPriceFen)} at ${Number(quote.fxRate).toFixed(4)})`,
            `Barang (${formatCny(quote.itemPriceFen)} pada kadar ${Number(quote.fxRate).toFixed(4)})`,
          )}
          value={formatMyr(quote.itemPriceSen)}
        />
        <Row label={t("Coordination fee", "Caj koordinasi")} value={formatMyr(quote.serviceFeeSen)} />
        {hasShipping ? (
          <Row
            label={t("Shipping estimate", "Anggaran penghantaran")}
            value={`${formatMyr(quote.shippingEstimateMinSen)} – ${formatMyr(quote.shippingEstimateMaxSen)}`}
          />
        ) : null}
        {quote.deliveryFeeSen > 0 ? <Row label={t("Lalamove delivery", "Penghantaran Lalamove")} value={formatMyr(quote.deliveryFeeSen)} /> : null}
        {quote.feeCreditSen > 0 ? <Row label={t("Search / consultation fee credit", "Kredit caj carian / konsultasi")} value={`−${formatMyr(quote.feeCreditSen)}`} /> : null}
        <div className="border-t border-white/10 pt-2">
          <Row
            label={<strong>{t("Pay now", "Bayar sekarang")}</strong>}
            value={<strong>{formatMyr(quote.totalMaxSen)}</strong>}
          />
        </div>
      </dl>
      {hasShipping ? (
        <p className="mt-3 text-xs text-muted-foreground">
          {t(
            "Shipping is collected at the top of the estimate. After the warehouse weigh-in, anything less is credited to your HaloHaul balance; if it's heavier, the extra is capped and settled before release.",
            "Caj penghantaran dikutip pada had atas anggaran. Selepas ditimbang di gudang, jika kurang, bakinya dikreditkan ke akaun HaloHaul anda; jika lebih berat, caj tambahan dihadkan dan diselesaikan sebelum barang dilepaskan.",
          )}
        </p>
      ) : null}
      {quote.status === "sent" ? (
        <p className="mt-2 text-xs text-muted-foreground">
          {t("Valid until", "Sah sehingga")} {fmtDateTime(quote.expiresAt, locale)}.
        </p>
      ) : null}
    </section>
  );
}

function Row({ label, value }: { label: React.ReactNode; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right tabular-nums">{value}</dd>
    </div>
  );
}
