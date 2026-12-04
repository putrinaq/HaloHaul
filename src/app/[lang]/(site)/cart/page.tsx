import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getDb } from "@/db/client";
import { DRAFT_TTL_DAYS, MAX_DRAFTS, summarizeDraft } from "@/domain/drafts";
import { translator } from "@/i18n/locale";
import { getLocale, getT } from "@/i18n/server";
import { fmtDateShort } from "@/lib/format";
import { getCatalog } from "@/server/data/categories";
import { listDrafts } from "@/server/drafts";
import { getSessionUser } from "@/server/session";
import { CartList, type CartItem } from "./CartList";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Cart", "Troli") };
}

export default async function CartPage({ searchParams }: PageProps<"/[lang]/cart">) {
  const t = await getT();
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="flex items-end justify-between gap-4">
        <h1 className="display text-5xl">{t("Cart", "Troli")}</h1>
        <Link href="/order/new" className="btn-secondary px-4">
          <Plus className="size-4" aria-hidden />
          {t("Add an item", "Tambah barang")}
        </Link>
      </div>
      <p className="mt-2 text-muted-foreground">
        {t(
          "Orders you've saved to finish later. Nothing is sent to us until you submit.",
          "Pesanan yang anda simpan untuk disiapkan kemudian. Tiada apa yang dihantar kepada kami sehingga anda tekan hantar.",
        )}
      </p>
      <Suspense fallback={<div className="mt-8 h-48 animate-pulse rounded-2xl bg-card" />}>
        <Cart searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Cart({ searchParams }: { searchParams: PageProps<"/[lang]/cart">["searchParams"] }) {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/cart");
  const db = getDb();
  const [drafts, catalog, params, locale] = await Promise.all([listDrafts(db, user.id), getCatalog(db), searchParams, getLocale()]);
  const t = translator(locale);
  const added = typeof params.added === "string" ? params.added : null;

  const items: CartItem[] = drafts.map((d) => ({
    id: d.id,
    savedOn: fmtDateShort(d.updatedAt, locale),
    summary: summarizeDraft(d.data, catalog),
  }));

  return (
    <>
      <CartList items={items} addedId={added && items.some((i) => i.id === added) ? added : null} />
      {items.length > 0 ? (
        <p className="mt-6 text-xs text-muted-foreground">
          {t(
            `Your cart holds up to ${MAX_DRAFTS} items. Items you don't touch for ${DRAFT_TTL_DAYS} days are removed.`,
            `Troli anda boleh simpan sehingga ${MAX_DRAFTS} barang. Barang yang tidak diusik selama ${DRAFT_TTL_DAYS} hari akan dibuang.`,
          )}
        </p>
      ) : null}
    </>
  );
}
