"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";

// Drag-and-drop and paste for the image uploaders, on top of their file pickers.
//
// Paste is page-wide (no one clicks an uploader before pressing Ctrl+V): an
// image on the clipboard goes to the uploader holding focus, else the one
// mounted most recently. Copying from Excel or a web page puts text *and* a
// picture on the clipboard, so when a text field has focus and there's text,
// the text paste wins and nothing is uploaded.

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const IMAGE_ACCEPT = IMAGE_TYPES.join(",");

/** Splits dropped/pasted files into the ones we take and a message about the rest. */
export function pickImages(files: Iterable<File>): { images: File[]; error: string | null } {
  const all = [...files];
  const images = all.filter((f) => (IMAGE_TYPES as readonly string[]).includes(f.type));
  const skipped = all.length - images.length;
  return {
    images,
    error: skipped === 0 ? null : skipped === all.length ? "Only JPEG, PNG or WebP images." : "Some files were skipped: only JPEG, PNG or WebP images.",
  };
}

interface Target {
  el: HTMLElement | null;
  take: (files: File[]) => void;
}

const targets: Target[] = [];

function isTextField(el: Element | null): boolean {
  if (!el) return false;
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLInputElement) return !["file", "checkbox", "radio", "button", "submit", "range", "color"].includes(el.type);
  return (el as HTMLElement).isContentEditable;
}

function onPaste(e: ClipboardEvent) {
  const data = e.clipboardData;
  if (!data || targets.length === 0) return;
  const files = [...data.items].filter((i) => i.kind === "file").map((i) => i.getAsFile()).filter((f): f is File => f !== null);
  if (files.length === 0) return;
  const active = document.activeElement;
  if (isTextField(active) && data.types.includes("text/plain")) return;
  const target = targets.find((t) => t.el?.contains(active)) ?? targets.at(-1)!;
  e.preventDefault();
  target.take(files);
}

/** A file dropped outside an uploader would open in the tab and lose the form. */
function stopStrayDrop(e: globalThis.DragEvent) {
  if (e.dataTransfer?.types.includes("Files")) e.preventDefault();
}

function register(t: Target) {
  if (targets.length === 0) {
    document.addEventListener("paste", onPaste);
    window.addEventListener("dragover", stopStrayDrop);
    window.addEventListener("drop", stopStrayDrop);
  }
  targets.push(t);
  return () => {
    targets.splice(targets.indexOf(t), 1);
    if (targets.length === 0) {
      document.removeEventListener("paste", onPaste);
      window.removeEventListener("dragover", stopStrayDrop);
      window.removeEventListener("drop", stopStrayDrop);
    }
  };
}

const hasFiles = (e: DragEvent) => e.dataTransfer?.types.includes("Files") ?? false;

/**
 * Spread `dropProps` on the uploader's outer element and give it `ref`.
 * `onFiles` gets every dropped or pasted file; filter with `pickImages`.
 * While `enabled` is false (full, uploads off) it takes nothing.
 */
export function useImageDrop<E extends HTMLElement = HTMLDivElement>(onFiles: (files: File[]) => void, enabled = true) {
  const ref = useRef<E>(null);
  const [dragging, setDragging] = useState(false);
  const latest = useRef(onFiles);
  useEffect(() => {
    latest.current = onFiles;
  });

  useEffect(() => {
    if (!enabled) return;
    return register({
      get el() {
        return ref.current;
      },
      take: (files) => latest.current(files),
    });
  }, [enabled]);

  const dropProps = {
    onDragEnter: (e: DragEvent<E>) => {
      if (!enabled || !hasFiles(e)) return;
      e.preventDefault();
      setDragging(true);
    },
    onDragOver: (e: DragEvent<E>) => {
      if (!enabled || !hasFiles(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: (e: DragEvent<E>) => {
      // Moving between children fires leave/enter pairs; only leaving the zone counts.
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
    },
    onDrop: (e: DragEvent<E>) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setDragging(false);
      if (enabled) latest.current([...e.dataTransfer.files]);
    },
  };

  return { ref, dragging, dropProps };
}
