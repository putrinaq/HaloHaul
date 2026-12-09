import { describe, expect, it } from "vitest";
import { seedCatalog } from "../db/seed/catalog";
import { DEFAULT_OPTION_ERROR, validateOrderInput, type OrderFormInput } from "./orderInput";

const catalog = seedCatalog();

const top = { height_cm: 172, weight_kg: 63, chest_cm: 96, shoulder_cm: 44, arm_length_cm: 62, body_length_cm: 70 };

const valid: OrderFormInput = {
  pathType: "url",
  productUrl: "【淘宝】 https://item.taobao.com/item.htm?id=123 复制打开",
  itemName: "Canvas sneakers",
  quantity: 1,
  category: "clothing_top",
  details: top,
  variantText: "White / L",
  conditionPreference: null,
  shippingMode: "air",
  fulfilment: "campus_pickup",
  domesticFreeShipping: false,
  remarks: "",
  referencePhotoKeys: [],
  saveMeasurements: true,
  contact: { displayName: "Ahmad Nazri", phone: "012-345 6789", campus: "Main campus" },
  acceptTerms: true,
};

function errors(input: Partial<OrderFormInput>) {
  const r = validateOrderInput({ ...valid, ...input }, catalog);
  if (r.ok) throw new Error("expected validation to fail");
  return r.fieldErrors;
}

describe("validateOrderInput", () => {
  it("normalises a valid link order", () => {
    const r = validateOrderInput(valid, catalog);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value).toMatchObject({
      pathType: "url",
      rerouted: false,
      platform: "taobao",
      productUrl: "https://item.taobao.com/item.htm?id=123",
      category: "clothing_top",
      categoryVersionId: "ver-clothing_top-1",
      details: top,
      variantText: "White / L",
      shippingMode: "air",
      contact: { displayName: "Ahmad Nazri", phone: "+60123456789", campus: "Main campus" },
    });
  });

  it("asks clothing for height and weight", () => {
    const e = errors({ details: { chest_cm: 96, shoulder_cm: 44, arm_length_cm: 62, body_length_cm: 70 } });
    expect(e).toEqual({ "details.height_cm": "Height (cm) is required", "details.weight_kg": "Weight (kg) is required" });
    expect(errors({ details: { ...top, weight_kg: 52.35 } })["details.weight_kg"]).toMatch(/0\.1/);
    expect(validateOrderInput({ ...valid, details: { ...top, weight_kg: 52.3 } }, catalog).ok).toBe(true);
  });

  it("names a missing measurement and keeps the rest", () => {
    const e = errors({ details: { height_cm: 172, weight_kg: 63, chest_cm: 96, shoulder_cm: 44, arm_length_cm: 62 } });
    expect(e).toEqual({ "details.body_length_cm": "Body length (cm) is required" });
  });

  it("requires a supported product link on the link path", () => {
    expect(errors({ productUrl: "" }).productUrl).toBe("Paste the product link");
    expect(errors({ productUrl: "https://www.amazon.com/dp/1" }).productUrl).toMatch(/We buy from .*I have a photo/);
  });

  it("reroutes a RedNote post to reverse search and asks for the condition", () => {
    const e = errors({ productUrl: "https://www.xiaohongshu.com/explore/abc" });
    expect(e).toEqual({ conditionPreference: "Tell us whether secondhand is OK" });

    const r = validateOrderInput({
      ...valid,
      productUrl: "https://www.xiaohongshu.com/explore/abc",
      conditionPreference: "either",
    }, catalog);
    expect(r).toMatchObject({ ok: true, value: { pathType: "reverse_search", rerouted: true, platform: "rednote" } });
  });

  it("requires a photo (or a post link) for reverse search", () => {
    const e = errors({ pathType: "reverse_search", productUrl: "", conditionPreference: "new_only" });
    expect(e.referencePhotoKeys).toMatch(/at least one photo/);
    const ok = validateOrderInput({
      ...valid,
      pathType: "reverse_search",
      productUrl: "",
      conditionPreference: "new_only",
      referencePhotoKeys: ["photos/u1/a.webp"],
    }, catalog);
    expect(ok).toMatchObject({ ok: true, value: { platform: "other", productUrl: null } });
  });

  it("takes a link from any website on a photo search, as a reference", () => {
    const r = validateOrderInput({
      ...valid,
      pathType: "reverse_search",
      productUrl: "Saw this https://www.pinterest.com/pin/875809458808665144/",
      conditionPreference: "new_only",
    }, catalog);
    expect(r).toMatchObject({
      ok: true,
      value: { pathType: "reverse_search", platform: "other", productUrl: "https://www.pinterest.com/pin/875809458808665144/" },
    });
    expect(errors({ pathType: "reverse_search", productUrl: "javascript:alert(1)", conditionPreference: "new_only" }).productUrl).toBeDefined();
  });

  it("requires a description for consultations", () => {
    const e = errors({ pathType: "consultation", productUrl: "", conditionPreference: "either", remarks: "hi" });
    expect(e.remarks).toMatch(/Describe what you need/);
  });

  it("takes no new digital-product orders", () => {
    // The path and the category still exist for old orders, but not for new ones.
    expect(validateOrderInput({ ...valid, pathType: "digital" }, catalog)).toMatchObject({
      ok: false,
      fieldErrors: { pathType: "Choose how you'd like to start" },
    });
    expect(errors({ category: "digital", details: { region: "SEA", delivery_email: "me@example.com" } }).category).toBe("Choose a category");
  });

  it("only offers PDD direct-ship for PDD links", () => {
    expect(errors({ shippingMode: "pdd_direct" }).shippingMode).toMatch(/shipping options shown/);
    const pdd = validateOrderInput({
      ...valid,
      productUrl: "https://mobile.yangkeduo.com/goods.html?goods_id=1",
      shippingMode: "pdd_direct",
    }, catalog);
    expect(pdd).toMatchObject({ ok: true, value: { platform: "pdd", shippingMode: "pdd_direct" } });
  });

  it("validates the WhatsApp number and terms", () => {
    expect(errors({ contact: { displayName: "A N", phone: "03-1234 5678", campus: "" } })["contact.phone"]).toMatch(
      /Malaysian mobile/,
    );
    expect(errors({ acceptTerms: false }).acceptTerms).toMatch(/accept the terms/);
  });

  it("always asks for the option when the category has none of its own", () => {
    expect(errors({ variantText: "" })).toEqual({ variantText: DEFAULT_OPTION_ERROR });
    expect(errors({ variantText: "   " })).toEqual({ variantText: DEFAULT_OPTION_ERROR });
    expect(validateOrderInput({ ...valid, variantText: "any" }, catalog).ok).toBe(true);
  });

  it("requires the variant for variant-driven categories", () => {
    expect(errors({ category: "cosmetics", details: {}, variantText: "" })).toEqual({ variantText: "Shade is required" });
  });

  it("reports errors in early fields even while later steps are still empty", () => {
    const r = validateOrderInput({ pathType: "url", productUrl: "https://www.amazon.com/dp/1", itemName: "", quantity: 1 }, catalog);
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.fieldErrors.productUrl).toMatch(/We buy from .*I have a photo/);
    expect(r.fieldErrors.itemName).toBeDefined();
    expect(Object.keys(r.fieldErrors)).toEqual(
      expect.arrayContaining(["productUrl", "itemName", "category", "shippingMode", "contact", "acceptTerms"]),
    );
  });

  it("caps quantity and photos", () => {
    expect(errors({ quantity: 0 }).quantity).toMatch(/at least 1/);
    expect(errors({ referencePhotoKeys: Array.from({ length: 7 }, (_, i) => `k${i}`) }).referencePhotoKeys).toMatch(/Up to 6/);
  });
});

describe("custom-made orders", () => {
  const PHOTO = "photos/studentUserId01/123e4567-e89b-12d3-a456-426614174000.webp";
  const custom: OrderFormInput = {
    ...valid,
    pathType: "custom",
    productUrl: "",
    itemName: "Stickers of my cat",
    quantity: 200,
    category: "custom_stickers",
    details: { cut: "Die-cut (follows the design)", size_cm: "5 × 5", finish: "Matte" },
    variantText: "4 designs, 50 of each",
    referencePhotoKeys: [PHOTO],
  };

  it("takes a design, no link and no condition, and big quantities", () => {
    const r = validateOrderInput(custom, catalog);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value).toMatchObject({ pathType: "custom", productUrl: null, quantity: 200, conditionPreference: "new_only", category: "custom_stickers", referencePhotoKeys: [PHOTO] });
  });

  it("needs the design", () => {
    const r = validateOrderInput({ ...custom, referencePhotoKeys: [] }, catalog);
    expect(r.ok ? null : r.fieldErrors.referencePhotoKeys).toMatch(/Upload your design/);
  });

  it("takes up to 30 designs, where other orders take 6 photos", () => {
    const keys = (n: number) => Array.from({ length: n }, () => PHOTO);
    expect(validateOrderInput({ ...custom, referencePhotoKeys: keys(30) }, catalog).ok).toBe(true);
    const r = validateOrderInput({ ...custom, referencePhotoKeys: keys(31) }, catalog);
    expect(r.ok ? "" : r.fieldErrors.referencePhotoKeys).toMatch(/Up to 30/);
    expect(errors({ referencePhotoKeys: keys(7) }).referencePhotoKeys).toMatch(/Up to 6/);
  });

  it("keeps custom products and other categories apart", () => {
    const linkOrder = validateOrderInput({ ...valid, category: "custom_stickers", details: custom.details }, catalog);
    expect(linkOrder.ok ? null : linkOrder.fieldErrors.category).toMatch(/Custom-made/);
    const customTop = validateOrderInput({ ...custom, category: "clothing_top", details: top }, catalog);
    expect(customTop.ok ? null : customTop.fieldErrors.category).toMatch(/what we should make/);
  });

  it("only lets custom orders go over 99", () => {
    expect(errors({ quantity: 100 }).quantity).toMatch(/more than 99/);
    const r = validateOrderInput({ ...custom, quantity: 5001 }, catalog);
    expect(r.ok ? null : r.fieldErrors.quantity).toMatch(/5,000/);
  });

  it("accepts a link to any shop that makes it", () => {
    const r = validateOrderInput({ ...custom, productUrl: "https://www.etsy.com/listing/123/custom-stickers" }, catalog);
    expect(r.ok && r.value.productUrl).toBe("https://www.etsy.com/listing/123/custom-stickers");
  });

  it("asks for the size when it isn't a standard one", () => {
    const base = { ...custom, category: "custom_mousepad", details: { size: "Other size", thickness: "3 mm" } };
    expect(validateOrderInput(base, catalog).ok).toBe(false);
    expect(validateOrderInput({ ...base, details: { ...base.details, custom_size: "70 × 35" } }, catalog).ok).toBe(true);
  });
});
