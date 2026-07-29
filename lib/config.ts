/**
 * Centralized business configuration. Values here were previously scattered
 * across lib/format.ts, lib/settings.ts, lib/shipping.ts, lib/compare.ts, and
 * lib/compress-image.ts (in some cases duplicated with conflicting values).
 * This is the single source of truth; those modules now read from here.
 *
 * These are still hardcoded (not admin-editable) — the exception is brand
 * contact info, which `lib/settings.ts` overrides with the database-backed
 * `site_settings` row whenever one exists.
 */

export const BRAND = {
  name: "Asif Brothers",
  tagline: "Engineering Hot Water for Pakistan",
  phone: "+92 309 8663850",
  whatsapp: "923098663850",
  email: "ghamzahmza123@gmail.com",
  address: "Industrial Area, Gujranwala, Pakistan",
} as const;

export const CURRENCY = {
  locale: "en-PK",
  prefix: "Rs ",
} as const;

/** Where shipments originate from — used to determine the shipping zone for an order. */
export const COMPANY_LOCATION = {
  city: "gujranwala",
  province: "punjab",
  country: "pakistan",
} as const;

export const SHIPPING_RATES = {
  /** Orders at or below this subtotal pay the standard fee; above it, the discounted fee. */
  freeShippingThresholdPkr: 20_000,
  standardFeePkr: 1_200,
  discountedFeePkr: 800,
} as const;

export const COMPARE_LIST = {
  maxItems: 3,
} as const;

export const PRODUCT_IMAGE_UPLOAD = {
  maxSizeMB: 0.5,
  maxWidthOrHeight: 1200,
  initialQuality: 0.85,
  outputType: "image/webp" as const,
  /** Extensions/MIME types accepted from an admin upload before compression. */
  acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"] as const,
  maxUploadSizeMB: 10,
} as const;
