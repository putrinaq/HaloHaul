import { z } from "zod";
import { findCategory, validateCategoryInput, type Catalog, type PublishedCategory } from "./catalog";
import {
  CONDITION_PREFERENCES,
  FULFILMENT_METHODS,
  SHIPPING_MODES,
  STUDENT_PATH_TYPES,
  type ConditionPreference,
  type FulfilmentMethod,
  type PathType,
  type Platform,
  type ShippingMode,
} from "./enums";
import { routeForLink, validateLinkFor } from "./links";
import { normalizeMyMobile } from "./phone";
import { availableShippingModes } from "./shippingOptions";

/** The option box for a category without its own option. */
export const DEFAULT_OPTION_LABEL = "Option: colour, size, version";
export const DEFAULT_OPTION_ERROR = "Tell us the colour, size or version (write “any” if it doesn't matter)";

// The order form's input, validated identically in the browser (as the React
// Hook Form resolver) and on the server (before insert). Field error keys are
// the form's field paths, e.g. "productUrl", "details.chest_cm", "contact.phone".

export const MAX_REFERENCE_PHOTOS = 6;
/** A custom-made order's designs: front, back, every sticker in a set... */
export const MAX_DESIGN_IMAGES = 30;
/** Most items; for more, the student leaves a remark and we quote in bulk. */
export const MAX_QUANTITY = 99;
/** Custom-made goods (stickers, cards, badges) are ordered by the hundred. */
export const MAX_CUSTOM_QUANTITY = 5000;
const BULK_MESSAGE = "For more than 99, leave a remark and we'll quote in bulk";

export const orderFormSchema = z.object({
  pathType: z.enum(STUDENT_PATH_TYPES, { error: "Choose how you'd like to start" }),
  /** Raw pasted text; the link is extracted and validated separately. */
  productUrl: z.string().max(4000).default(""),
  itemName: z
    .string()
    .trim()
    .min(2, "Tell us what the item is, e.g. “Canvas sneakers”")
    .max(120, "Keep the item name under 120 characters"),
  quantity: z.coerce
    .number({ error: "Quantity must be a number" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(MAX_CUSTOM_QUANTITY, `For more than ${MAX_CUSTOM_QUANTITY.toLocaleString("en-MY")}, leave a remark and we'll quote in bulk`),
  category: z.string().min(1, "Choose a category"),
  details: z.record(z.string(), z.unknown()).default({}),
  variantText: z.string().trim().max(200, "Keep the option under 200 characters").default(""),
  conditionPreference: z.enum(CONDITION_PREFERENCES).optional().nullable(),
  shippingMode: z.enum(SHIPPING_MODES, { error: "Choose a shipping option" }),
  fulfilment: z.enum(FULFILMENT_METHODS).default("campus_pickup"),
  domesticFreeShipping: z.boolean().default(false),
  remarks: z.string().trim().max(2000, "Keep remarks under 2,000 characters").default(""),
  referencePhotoKeys: z
    .array(z.string().max(300))
    // The most any order takes; all but custom-made are held to fewer below.
    .max(MAX_DESIGN_IMAGES, `Up to ${MAX_DESIGN_IMAGES} photos`)
    .default([]),
  saveMeasurements: z.boolean().default(true),
  contact: z.object({
    displayName: z.string().trim().min(2, "Enter your name").max(80),
    phone: z.string().trim().min(1, "Enter your WhatsApp number"),
    campus: z.string().trim().max(120).default(""),
  }),
  acceptTerms: z.boolean().refine((v) => v, "Please accept the terms to submit"),
});

export type OrderFormInput = z.input<typeof orderFormSchema>;
export type OrderFormValues = z.output<typeof orderFormSchema>;

export interface NormalizedOrder {
  pathType: PathType;
  /** True if a content-post link moved this from "url" to "reverse_search". */
  rerouted: boolean;
  platform: Platform;
  productUrl: string | null;
  itemName: string;
  quantity: number;
  /** Category key, and the published version the details were validated against. */
  category: string;
  categoryVersionId: string;
  details: Record<string, unknown>;
  variantText: string | null;
  conditionPreference: ConditionPreference | null;
  shippingMode: ShippingMode;
  fulfilment: FulfilmentMethod;
  domesticFreeShipping: boolean;
  remarks: string | null;
  referencePhotoKeys: string[];
  saveMeasurements: boolean;
  contact: { displayName: string; phone: string; campus: string | null };
}

function isComplete(v: Partial<OrderFormValues>): v is OrderFormValues {
  return (Object.keys(orderFormSchema.shape) as Array<keyof OrderFormValues>).every(
    (k) => k === "conditionPreference" || v[k] !== undefined,
  );
}

export type OrderValidationResult =
  | { ok: true; value: NormalizedOrder }
  | { ok: false; fieldErrors: Record<string, string> };

/**
 * `catalog` is the published category catalogue (loaded on the server, passed to
 * the form as props), so both sides validate against the same definitions.
 */
export function validateOrderInput(raw: unknown, catalog: Catalog): OrderValidationResult {
  const fieldErrors: Record<string, string> = {};
  const add = (key: string, message: string) => {
    fieldErrors[key] ??= message;
  };

  // Parse each field on its own so one bad or not-yet-filled field (e.g. the
  // shipping mode on a later form step) never hides errors in the others —
  // the multi-step form validates step by step with this same function.
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const v: Partial<OrderFormValues> = {};
  for (const key of Object.keys(orderFormSchema.shape) as Array<keyof typeof orderFormSchema.shape>) {
    const r = orderFormSchema.shape[key].safeParse(obj[key]);
    if (r.success) (v as Record<string, unknown>)[key] = r.data;
    else for (const issue of r.error.issues) add([key, ...issue.path.map(String)].join("."), issue.message);
  }

  // ---- link and path routing ----------------------------------------------
  let pathType: PathType | undefined = v.pathType;
  let rerouted = false;
  let platform: Platform = "other";
  let productUrl: string | null = null;
  const linkText = (v.productUrl ?? "").trim();

  if (pathType === "url" && !linkText) add("productUrl", "Paste the product link");
  if (linkText) {
    const link = validateLinkFor(pathType, linkText);
    if (!link.ok) {
      add("productUrl", link.error);
    } else {
      platform = link.platform;
      productUrl = link.url;
      if (pathType) ({ pathType, rerouted } = routeForLink(pathType, link));
    }
  }

  // ---- category ------------------------------------------------------------
  let category: PublishedCategory | null = null;
  if (v.category !== undefined) {
    category = findCategory(catalog, v.category);
    // Only physical categories take new orders.
    if (category?.fulfilment !== "physical") category = null;
    if (!category) add("category", "Choose a category");
    // Custom-made products only under "Custom-made", and nothing else there.
    else if (pathType && category.madeToOrder !== (pathType === "custom")) {
      add("category", category.madeToOrder ? "Start a “Custom-made” order for this" : "Choose what we should make");
      category = null;
    }
  }
  if (pathType !== "custom" && (v.quantity ?? 0) > MAX_QUANTITY) add("quantity", BULK_MESSAGE);

  const cat = category
    ? validateCategoryInput(category.definition, catalog.measurements, v.details ?? {}, v.variantText)
    : null;
  if (cat && !cat.ok) {
    for (const [key, message] of Object.entries(cat.fieldErrors)) {
      add(key === "variant_text" ? "variantText" : `details.${key}`, message);
    }
  }
  // A category with its own option (Colour, Shade…) says whether it's required.
  // Otherwise we always ask: colour, size or version is what gets bought wrong.
  if (category && !category.definition.option && !v.variantText) {
    add("variantText", DEFAULT_OPTION_ERROR);
  }

  // ---- what we're searching from ----------------------------------------
  if (pathType === "reverse_search" && (v.referencePhotoKeys ?? []).length === 0 && !productUrl) {
    add("referencePhotoKeys", "Add at least one photo or screenshot of the item");
  }
  if (pathType !== "custom" && (v.referencePhotoKeys ?? []).length > MAX_REFERENCE_PHOTOS) {
    add("referencePhotoKeys", `Up to ${MAX_REFERENCE_PHOTOS} photos`);
  }
  if (pathType === "custom" && (v.referencePhotoKeys ?? []).length === 0) {
    add("referencePhotoKeys", "Upload your design: the image the maker should print or copy");
  }
  // Made to order is always new.
  const needsCondition = pathType !== "custom" && (pathType === "reverse_search" || pathType === "consultation" || !productUrl);
  if (pathType && needsCondition && !v.conditionPreference) {
    add("conditionPreference", "Tell us whether secondhand is OK");
  }
  if (pathType === "consultation" && (v.remarks ?? "").length < 10) {
    add("remarks", "Describe what you need (and your budget) so we can research it");
  }

  // ---- shipping ------------------------------------------------------------
  if (pathType && category && v.shippingMode) {
    const modes = availableShippingModes(platform, pathType, category);
    if (!modes.includes(v.shippingMode)) {
      add(
        "shippingMode",
        modes.length === 0 ? "This category can't be shipped from this platform" : "Choose one of the shipping options shown",
      );
    }
  }

  // ---- contact -------------------------------------------------------------
  const phone = v.contact ? normalizeMyMobile(v.contact.phone) : null;
  if (v.contact && !phone) add("contact.phone", "Enter a Malaysian mobile number, e.g. 012-345 6789");

  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors };
  // Every field parsed and every cross-field rule passed past this point.
  if (!pathType || !category || !cat?.ok || !phone || !isComplete(v)) return { ok: false, fieldErrors: { _form: "Incomplete order" } };
  const shippable = v.shippingMode !== "none";

  return {
    ok: true,
    value: {
      pathType,
      rerouted,
      platform,
      productUrl,
      itemName: v.itemName,
      quantity: v.quantity,
      category: category.key,
      categoryVersionId: category.versionId,
      details: cat.details,
      variantText: v.variantText || null,
      // Made to order is always new (and the database wants a condition when there's no link).
      conditionPreference: pathType === "custom" ? "new_only" : (v.conditionPreference ?? null),
      shippingMode: v.shippingMode,
      fulfilment: shippable ? v.fulfilment : "campus_pickup",
      domesticFreeShipping: shippable && v.domesticFreeShipping,
      remarks: v.remarks || null,
      referencePhotoKeys: v.referencePhotoKeys,
      saveMeasurements: v.saveMeasurements,
      contact: { displayName: v.contact.displayName, phone, campus: v.contact.campus || null },
    },
  };
}
