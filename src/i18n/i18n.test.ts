import { describe, expect, it } from "vitest";
import { trCatalog } from "./catalog";
import { negotiateLocale, translator } from "./locale";
import { trMessage, trResult } from "./messages";

describe("negotiateLocale", () => {
  it("picks Malay only when the browser prefers it over English", () => {
    expect(negotiateLocale(null)).toBe("en");
    expect(negotiateLocale("en-US,en;q=0.9")).toBe("en");
    expect(negotiateLocale("ms-MY,ms;q=0.9,en;q=0.8")).toBe("ms");
    expect(negotiateLocale("en-GB,ms;q=0.5")).toBe("en");
    expect(negotiateLocale("zh-CN,ms;q=0.7,en;q=0.5")).toBe("ms");
    expect(negotiateLocale("id-ID")).toBe("ms");
    expect(negotiateLocale("fr-FR,de;q=0.8")).toBe("en");
    expect(negotiateLocale("ms;q=0,en;q=0.5")).toBe("en");
  });
});

describe("translator", () => {
  it("returns the version for the locale, for text and anything else", () => {
    expect(translator("en")("Pay", "Bayar")).toBe("Pay");
    expect(translator("ms")("Pay", "Bayar")).toBe("Bayar");
    expect(translator("ms")(null, 1)).toBe(1);
  });
});

describe("trMessage", () => {
  it("leaves English alone and translates known messages", () => {
    expect(trMessage("Choose a category", "en")).toBe("Choose a category");
    expect(trMessage("Choose a category", "ms")).toBe("Pilih kategori");
  });

  it("translates messages with numbers and field names in them", () => {
    expect(trMessage("Up to 6 photos", "ms")).toBe("Sehingga 6 gambar");
    expect(trMessage("Chest (cm) is required", "ms")).toBe("Dada (cm) diperlukan");
    expect(trMessage("Chest (cm) must be between 50 and 200", "ms")).toBe("Dada (cm) mestilah antara 50 dan 200");
    expect(trMessage("Card payments start at RM 2.00. Please pay this by DuitNow.", "ms")).toBe(
      "Bayaran kad bermula dari RM 2.00. Sila bayar ini melalui DuitNow.",
    );
  });

  it("falls back to the English for a message it doesn't know", () => {
    expect(trMessage("A brand new message.", "ms")).toBe("A brand new message.");
  });

  it("translates an action result's error, form error and field errors", () => {
    const r = trResult({ ok: false, error: "Check the highlighted fields.", fieldErrors: { phone: "Enter your WhatsApp number" } }, "ms");
    expect(r).toEqual({ ok: false, error: "Semak ruangan yang ditanda.", fieldErrors: { phone: "Masukkan nombor WhatsApp anda" } });
    expect(trResult({ ok: false, formError: "Incomplete order", fieldErrors: {} }, "ms").formError).toBe("Pesanan belum lengkap");
    expect(trResult({ ok: true }, "ms")).toEqual({ ok: true });
  });
});

describe("trCatalog", () => {
  it("translates the shipped catalog, keeping units and unknown names", () => {
    expect(trCatalog("Shoes", "ms")).toBe("Kasut");
    expect(trCatalog("Shoes", "en")).toBe("Shoes");
    expect(trCatalog("Size (cm)", "ms")).toBe("Saiz (cm)");
    expect(trCatalog("Waist (cm)", "ms")).toBe("Pinggang (cm)");
    expect(trCatalog("e.g. 5 × 5", "ms")).toBe("cth. 5 × 5");
    expect(trCatalog("Plushies", "ms")).toBe("Plushies");
  });
});
