import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getT } from "@/i18n/server";
import { SectionHeading } from "./SectionHeading";

export async function Transparency() {
  const t = await getT();
  const ITEMS = [
    {
      id: "fees",
      title: t("Fees in full", "Caj penuh"),
      body: t(
        "Product cost, service fee, and shipping are always shown separately. We don't bundle them.",
        "Harga produk, caj servis dan penghantaran sentiasa ditunjuk berasingan. Kami tak gabungkan semuanya.",
      ),
    },
    {
      id: "shipping",
      title: t("Warehouse-accurate shipping", "Caj penghantaran ikut timbangan gudang"),
      body: t(
        "Your final shipping charge comes from the warehouse weigh-in. Any difference is settled before release.",
        "Caj penghantaran akhir anda ikut timbangan di gudang. Sebarang beza diselesaikan sebelum barang dilepaskan.",
      ),
    },
    {
      id: "photos",
      title: t("Photos where available", "Gambar jika ada"),
      body: t(
        "QC photos from the forwarding agent when supported. We tell you which agents provide what.",
        "Gambar QC daripada ejen forwarder jika disediakan. Kami beritahu ejen mana yang sediakan apa.",
      ),
    },
    {
      id: "balance",
      title: t("Nothing ships with a balance", "Tiada barang dihantar dengan baki tertunggak"),
      body: t(
        "Any outstanding shipping difference is settled before your parcel is released. No exceptions.",
        "Sebarang beza caj penghantaran mesti diselesaikan sebelum bungkusan anda dilepaskan. Tiada pengecualian.",
      ),
    },
  ];
  return (
    <section className="mx-auto grid max-w-6xl gap-4 px-4 py-12 sm:py-16 lg:grid-cols-[5fr_7fr] lg:gap-16">
      <div className="lg:sticky lg:top-32 lg:self-start">
        <SectionHeading
          title={t("Built on transparency", "Dibina atas ketelusan")}
          lede={t("Nothing hidden, nothing bundled.", "Tiada yang disembunyi, tiada yang digabung-gabung.")}
          className="lg:mb-0"
        />
      </div>
      <Accordion type="multiple" defaultValue={ITEMS.map((i) => i.id)} className="lg:pt-6">
        {ITEMS.map((item, i) => (
          <AccordionItem
            key={item.id}
            value={item.id}
            data-scroll-defer
            style={{ "--d": i }}
            className="reveal border-white/15"
          >
            <AccordionTrigger className="py-6 text-lg font-semibold sm:text-xl">
              <span className="flex items-baseline gap-4">
                <span className="text-sm font-normal text-white/40 tabular-nums">0{i + 1}</span>
                {item.title}
              </span>
            </AccordionTrigger>
            <AccordionContent className="pb-6 pl-9 text-base text-white/75">{item.body}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
