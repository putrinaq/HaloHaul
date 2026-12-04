"use client";

import { CircleCheck, CircleAlert, ShoppingCart, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { MAX_SUBMIT_AT_ONCE, type DraftSummary } from "@/domain/drafts";
import { siteLabels } from "@/domain/labels";
import { useLocale } from "@/i18n/client";
import { trCatalog } from "@/i18n/catalog";
import { translator } from "@/i18n/locale";
import { trMessage } from "@/i18n/messages";
import { orderNo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { removeDraftAction, submitDraftsAction, type SubmitDraftOutcome } from "./actions";

export interface CartItem {
  id: string;
  savedOn: string;
  summary: DraftSummary;
}

export function CartList({ items, addedId }: { items: CartItem[]; addedId: string | null }) {
  const router = useRouter();
  const [accepted, setAccepted] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Array<{ orderId: number; name: string }>>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const locale = useLocale();
  const t = translator(locale);
  const tm = (m: string) => trMessage(m, locale);

  const ready = items.filter((i) => i.summary.ready);
  const toSubmit = ready.slice(0, MAX_SUBMIT_AT_ONCE);

  function remove(id: string) {
    if (confirmRemove !== id) return setConfirmRemove(id);
    startTransition(async () => {
      await removeDraftAction(id);
      setConfirmRemove(null);
      router.refresh();
    });
  }

  function submitReady() {
    setFormError(null);
    startTransition(async () => {
      const res = await submitDraftsAction({ ids: toSubmit.map((i) => i.id), acceptTerms: accepted });
      if (res.error) return setFormError(res.error);
      const names = new Map(items.map((i) => [i.id, i.summary.itemName]));
      const ok = res.outcomes.filter((o): o is Extract<SubmitDraftOutcome, { ok: true }> => o.ok);
      setSubmitted((s) => [...s, ...ok.map((o) => ({ orderId: o.orderId, name: names.get(o.id) ?? "" }))]);
      setErrors(Object.fromEntries(res.outcomes.filter((o) => !o.ok).map((o) => [o.id, (o as { error: string }).error])));
      setAccepted(false);
      router.refresh();
    });
  }

  return (
    <div className="mt-8 space-y-6">
      {addedId && submitted.length === 0 ? (
        <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-sm text-emerald-100">
          <CircleCheck className="size-4 shrink-0" aria-hidden />
          {t("Saved to your cart.", "Disimpan dalam troli anda.")}
          <Link href="/order/new" className="ml-auto underline underline-offset-2">
            {t("Add another", "Tambah lagi")}
          </Link>
        </p>
      ) : null}

      {submitted.length > 0 ? (
        <div role="status" className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-sm text-emerald-100">
          <p className="font-medium">
            {t(
              `${submitted.length} order${submitted.length === 1 ? "" : "s"} sent. We'll reply with a quote for each.`,
              `${submitted.length} pesanan dihantar. Kami akan balas dengan sebut harga untuk setiap satu.`,
            )}
          </p>
          <ul className="mt-2 space-y-1">
            {submitted.map((s) => (
              <li key={s.orderId}>
                <Link href={`/orders/${s.orderId}`} className="underline underline-offset-2">
                  {orderNo(s.orderId)} {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {items.length === 0 ? (
        submitted.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl bg-card px-6 py-10 text-center">
            <span className="icon-chip size-12">
              <ShoppingCart className="size-5" aria-hidden />
            </span>
            <p className="mt-4 font-medium">{t("Your cart is empty", "Troli anda kosong")}</p>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              {t("Start an order and press", "Mula pesanan dan tekan")} <span className="text-foreground">{t("Add to cart", "Tambah ke troli")}</span>{" "}
              {t("to save it for later.", "untuk menyimpannya bagi kemudian.")}
            </p>
            <Link href="/order/new" className="btn-primary mt-6 w-full sm:w-auto">
              {t("Start an order", "Mula pesanan")}
            </Link>
          </div>
        ) : null
      ) : (
        <ul className="divide-y divide-white/10 overflow-hidden rounded-2xl bg-card">
          {items.map((item) => {
            const s = item.summary;
            const error = errors[item.id];
            return (
              <li key={item.id} className={cn("p-4", item.id === addedId && "bg-white/3")}>
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{s.itemName}</p>
                    <p className="text-xs text-muted-foreground">
                      {[
                        s.pathType ? siteLabels(locale).path[s.pathType] : null,
                        s.categoryName ? trCatalog(s.categoryName, locale) : null,
                        s.quantity > 1 ? `× ${s.quantity}` : null,
                        t(`saved ${item.savedOn}`, `disimpan ${item.savedOn}`),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {s.ready && !error ? (
                      <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-0.5 text-xs text-emerald-200">
                        <CircleCheck className="size-3.5" aria-hidden />
                        {t("Ready to submit", "Sedia untuk dihantar")}
                      </p>
                    ) : (
                      <p className="mt-2 flex items-start gap-1.5 text-xs text-amber-200">
                        <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
                        <span>
                          {error
                            ? tm(error)
                            : t(
                                `${s.missing} thing${s.missing === 1 ? "" : "s"} to finish${s.firstProblem ? `: ${s.firstProblem}` : ""}`,
                                `${s.missing} perkara perlu disiapkan${s.firstProblem ? `: ${tm(s.firstProblem)}` : ""}`,
                              )}
                        </span>
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Link href={`/order/new?draft=${item.id}`} className="btn-secondary h-10 px-3 text-sm">
                      {s.ready ? t("Open", "Buka") : t("Finish", "Siapkan")}
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      onBlur={() => setConfirmRemove((c) => (c === item.id ? null : c))}
                      disabled={pending}
                      aria-label={
                        confirmRemove === item.id
                          ? t(`Tap again to remove ${s.itemName}`, `Ketik sekali lagi untuk buang ${s.itemName}`)
                          : t(`Remove ${s.itemName}`, `Buang ${s.itemName}`)
                      }
                      className={cn(
                        "grid h-10 min-w-10 place-items-center rounded-lg px-2 text-sm transition-colors",
                        confirmRemove === item.id ? "bg-destructive/15 text-destructive" : "text-muted-foreground hover:bg-white/10 hover:text-foreground",
                      )}
                    >
                      {confirmRemove === item.id ? t("Remove?", "Buang?") : <Trash2 className="size-4" aria-hidden />}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {items.length > 0 ? (
        <div className="space-y-4 rounded-2xl bg-card p-4 sm:p-5">
          {ready.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("Finish an item to submit it from here.", "Siapkan sesuatu barang untuk menghantarnya dari sini.")}</p>
          ) : (
            <>
              <label className="flex items-start gap-3 text-sm">
                <Checkbox className="mt-0.5" checked={accepted} onCheckedChange={(v) => setAccepted(v === true)} />
                <span>
                  {t("I've read the", "Saya telah membaca")}{" "}
                  <Link href="/terms" target="_blank" className="underline">
                    {t("Terms & Conditions", "Terma & Syarat")}
                  </Link>{" "}
                  {t("and", "dan")}{" "}
                  <Link href="/privacy" target="_blank" className="underline">
                    {t("Privacy Policy", "Dasar Privasi")}
                  </Link>
                  {t(
                    ": free cancellation until we buy the item, shipping is an estimate until the weigh-in.",
                    ": pembatalan percuma sehingga kami beli barang itu, caj penghantaran ialah anggaran sehingga ditimbang.",
                  )}
                </span>
              </label>
              {formError ? (
                <p role="alert" className="text-sm text-destructive">
                  {tm(formError)}
                </p>
              ) : null}
              <button type="button" onClick={submitReady} disabled={!accepted || pending} className="btn-primary h-12 w-full">
                {pending
                  ? t("Sending…", "Menghantar…")
                  : t(`Submit ${toSubmit.length} ready order${toSubmit.length === 1 ? "" : "s"}`, `Hantar ${toSubmit.length} pesanan yang sedia`)}
              </button>
              {ready.length > toSubmit.length ? (
                <p className="text-xs text-muted-foreground">
                  {t(`Up to ${MAX_SUBMIT_AT_ONCE} at a time; the rest stay in your cart.`, `Sehingga ${MAX_SUBMIT_AT_ONCE} sekali gus; selebihnya kekal dalam troli anda.`)}
                </p>
              ) : null}
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
