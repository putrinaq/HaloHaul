"use client";

import { ImagePlus, X } from "lucide-react";
import { useId, useState } from "react";
import { uploadImage } from "@/lib/uploadImage";
import { IMAGE_ACCEPT, pickImages, useImageDrop } from "@/lib/useImageDrop";
import { cn } from "@/lib/utils";

export interface UploadedImage {
  key: string;
  /** Thumbnail URL for the preview (short-lived). */
  url: string;
}

type Purpose = "help" | "sourcing" | "qc" | "product" | "store";

/**
 * Admin image picker: uploads straight to storage (re-encoded to WebP with a
 * thumbnail on the server) and keeps the resulting keys.
 */
export function ImagesInput({
  value,
  onChange,
  purpose,
  max = 6,
  label = "Add photo",
}: {
  value: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  purpose: Purpose;
  max?: number;
  label?: string;
}) {
  const id = useId();
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const room = Math.max(0, max - value.length - busy);
  const { ref, dragging, dropProps } = useImageDrop<HTMLUListElement>((files) => void add(files), room > 0);

  async function add(files: File[]) {
    const { images, error: skipped } = pickImages(files);
    setError(skipped);
    if (images.length === 0) return;
    const picked = images.slice(0, room);
    if (images.length > picked.length) setError(max === 1 ? "One image only." : `Up to ${max} images.`);
    setBusy((n) => n + picked.length);
    // In parallel; the images keep the order they were picked in.
    const results = await Promise.allSettled(
      picked.map((file) => uploadImage(file, "/api/admin/uploads", { purpose }).finally(() => setBusy((n) => n - 1))),
    );
    const done: UploadedImage[] = [];
    for (const r of results) {
      if (r.status === "fulfilled") done.push({ key: r.value.key, url: r.value.previewUrl });
      else setError((r.reason as Error).message);
    }
    if (done.length) onChange([...value, ...done]);
  }

  return (
    <div>
      <ul
        ref={ref}
        {...dropProps}
        className={cn("-m-1.5 flex flex-wrap gap-2 rounded-xl p-1.5 transition-colors", dragging && "bg-white/5 outline-2 outline-white/40 outline-dashed")}
      >
        {value.map((img) => (
          <li key={img.key} className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element -- short-lived presigned URL */}
            <img src={img.url} alt="" className="size-20 rounded-xl border border-white/10 object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((v) => v.key !== img.key))}
              aria-label="Remove photo"
              className="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full border border-white/20 bg-neutral-900 text-white/80 hover:text-white"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </li>
        ))}
        {Array.from({ length: busy }, (_, i) => (
          <li key={`busy-${i}`} className="size-20 animate-pulse rounded-xl bg-white/10" aria-label="Uploading" />
        ))}
        {value.length + busy < max ? (
          <li>
            <label
              htmlFor={id}
              className="flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/25 text-xs text-white/60 transition-colors hover:border-white/50 hover:text-white"
            >
              <ImagePlus className="size-5" aria-hidden />
              {dragging ? "Drop here" : label}
            </label>
            <input
              id={id}
              type="file"
              accept={IMAGE_ACCEPT}
              multiple={max > 1}
              className="sr-only"
              onChange={(e) => {
                void add([...(e.target.files ?? [])]);
                e.target.value = "";
              }}
            />
          </li>
        ) : null}
      </ul>
      {value.length + busy < max ? <p className="mt-2 hidden text-xs text-white/50 pointer-fine:block">Or drag images here, or paste one.</p> : null}
      {error ? (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
