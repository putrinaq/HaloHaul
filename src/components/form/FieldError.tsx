"use client";

import { useLocale } from "@/i18n/client";
import { trMessage } from "@/i18n/messages";

/** A field's error, in the reader's language (validation messages are written in English). */
export function FieldError({ id, message }: { id?: string; message?: string }) {
  const locale = useLocale();
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-destructive">
      {trMessage(message, locale)}
    </p>
  );
}
