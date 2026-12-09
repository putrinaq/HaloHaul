"use client";

import { ImagePlus, Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/i18n/client";
import { translator } from "@/i18n/locale";
import { trMessage } from "@/i18n/messages";
import { uploadImage } from "@/lib/uploadImage";
import { IMAGE_ACCEPT, pickImages, useImageDrop } from "@/lib/useImageDrop";
import { cn } from "@/lib/utils";

/**
 * Uploads straight to R2 via presigned URLs, then the server re-encodes the
 * image (stripping EXIF/GPS). `value` holds the final storage keys.
 */
export function PhotoUploader({
  value,
  onChange,
  max,
  enabled,
  invalid,
  describedBy,
  purpose = "reference",
}: {
  value: string[];
  onChange: (keys: string[]) => void;
  max: number;
  enabled: boolean;
  invalid?: boolean;
  describedBy?: string;
  /** "design": a custom-made order's artwork, also kept full size for the maker (and allowed bigger). */
  purpose?: "reference" | "design";
}) {
  const locale = useLocale();
  const t = translator(locale);
  const input = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);
  // The list as it is now: uploads finish later, after removals or another batch.
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);
  const room = max - value.length - busy;
  function update(keys: string[]) {
    latest.current = keys;
    onChange(keys);
  }

  async function onFiles(files: File[]) {
    const { images, error: skipped } = pickImages(files);
    setError(skipped);
    if (images.length === 0) return;
    const chosen = images.slice(0, Math.max(0, room));
    if (images.length > chosen.length) setError(`Up to ${max} photos.`);
    setBusy((n) => n + chosen.length);
    // A few at a time (a design batch can be 30 big files); the photos keep
    // the order they were picked in.
    const results: PromiseSettledResult<{ key: string; previewUrl: string }>[] = [];
    let next = 0;
    async function worker() {
      while (next < chosen.length) {
        const i = next++;
        try {
          results[i] = { status: "fulfilled", value: await uploadImage(chosen[i], "/api/uploads", { purpose }) };
        } catch (reason) {
          results[i] = { status: "rejected", reason };
        } finally {
          setBusy((n) => n - 1);
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(3, chosen.length) }, worker));
    const added: string[] = [];
    for (const r of results) {
      if (r.status === "fulfilled") {
        added.push(r.value.key);
        setPreviews((p) => ({ ...p, [r.value.key]: r.value.previewUrl }));
      } else {
        setError(r.reason instanceof Error ? r.reason.message : "Upload failed");
      }
    }
    if (added.length) update([...latest.current, ...added]);
    if (input.current) input.current.value = "";
  }

  const { ref, dragging, dropProps } = useImageDrop((files) => void onFiles(files), enabled && room > 0);

  if (!enabled) {
    return (
      <p className="rounded-lg border border-dashed border-white/20 p-4 text-sm text-muted-foreground">
        Photo uploads aren&apos;t available right now — describe the item in the remarks instead, or paste a link.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div
        ref={ref}
        {...dropProps}
        className={cn("-m-2 flex flex-wrap gap-3 rounded-xl p-2 transition-colors", dragging && "bg-white/5 outline-2 outline-white/40 outline-dashed")}
      >
        {value.map((key) => (
          <div key={key} className="relative size-24 overflow-hidden rounded-lg bg-muted">
            {previews[key] ? (
              // eslint-disable-next-line @next/next/no-img-element -- presigned R2 URL
              <img src={previews[key]} alt={t("Uploaded photo", "Gambar dimuat naik")} className="size-full object-cover" />
            ) : null}
            <button
              type="button"
              onClick={() => update(value.filter((k) => k !== key))}
              aria-label={t("Remove photo", "Buang gambar")}
              className="absolute top-1 right-1 grid size-7 place-items-center rounded-full bg-black/70 transition-colors hover:bg-black"
            >
              <X className="size-4" />
            </button>
          </div>
        ))}
        {Array.from({ length: busy }).map((_, i) => (
          <div key={`busy-${i}`} className="grid size-24 place-items-center rounded-lg bg-muted">
            <Loader2 className="size-5 animate-spin" aria-label={t("Uploading", "Memuat naik")} />
          </div>
        ))}
        {value.length + busy < max ? (
          <button
            type="button"
            onClick={() => input.current?.click()}
            aria-describedby={describedBy}
            className={cn(
              "grid size-24 place-items-center rounded-lg border border-dashed text-muted-foreground transition-colors hover:bg-white/5",
              invalid ? "border-destructive" : "border-white/30",
            )}
          >
            <span className="flex flex-col items-center gap-1 text-xs">
              <ImagePlus className="size-5" />{" "}
              {dragging ? t("Drop here", "Lepaskan di sini") : purpose === "design" ? t("Add design", "Tambah reka bentuk") : t("Add photo", "Tambah gambar")}
            </span>
          </button>
        ) : null}
      </div>
      {value.length > 1 ? (
        <p className="flex items-center gap-3 text-xs text-muted-foreground">
          {t(`${value.length} of ${max}`, `${value.length} daripada ${max}`)}
          <button type="button" onClick={() => update([])} className="underline underline-offset-2 hover:text-foreground">
            {t("Remove all", "Buang semua")}
          </button>
        </p>
      ) : null}
      <input
        ref={input}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        hidden
        onChange={(e) => void onFiles([...(e.target.files ?? [])])}
      />
      <p className="text-xs text-muted-foreground">
        <span className="hidden pointer-fine:inline">
          {purpose === "design"
            ? t("Drag files here or paste an image. ", "Seret fail ke sini atau tampal imej. ")
            : t("Drag photos here or paste a screenshot. ", "Seret gambar ke sini atau tampal tangkapan skrin. ")}
        </span>
        {purpose === "design"
          ? t("JPEG, PNG or WebP, up to 25 MB each.", "JPEG, PNG atau WebP, sehingga 25 MB setiap satu.")
          : t("JPEG, PNG or WebP, up to 10 MB each.", "JPEG, PNG atau WebP, sehingga 10 MB setiap satu.")}{" "}
        {t("Location data is removed.", "Data lokasi akan dibuang.")}
      </p>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {trMessage(error, locale)}
        </p>
      ) : null}
    </div>
  );
}
