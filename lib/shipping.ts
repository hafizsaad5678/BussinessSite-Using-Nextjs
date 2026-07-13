/**
 * Shipping cost calculation — copied verbatim from geyser/src/lib/shipping.ts
 * and adapted for Next.js (no external imports).
 */

export const COMPANY_CITY     = "gujranwala";
export const COMPANY_PROVINCE = "punjab";
export const COMPANY_COUNTRY  = "pakistan";

export type ShippingZones = {
  city?:          number | null;
  province?:      number | null;
  country?:       number | null;
  international?: number | null;
};

type ProductShipping = {
  shippingZones?: ShippingZones | null;
  shipping_zones?: ShippingZones | null;
};

type CartItem = {
  quantity: number;
  product?: ProductShipping;
  products?: ProductShipping;
};

function norm(s: string): string {
  return s.trim().toLowerCase().replace(/[^a-z]/g, "");
}

export function resolveZone(
  city:     string,
  province: string,
  country:  string,
): "city" | "province" | "country" | "international" {
  const c  = norm(city);
  const pr = norm(province);
  const co = norm(country);

  if (c  === COMPANY_CITY)     return "city";
  if (pr === COMPANY_PROVINCE) return "province";
  if (co === COMPANY_COUNTRY || co === "pk" || co === "") return "country";
  return "international";
}

function productFee(zones: ShippingZones, zone: "city" | "province" | "country" | "international"): number | null {
  const fee = zones[zone];
  return fee != null ? Number(fee) : null;
}

export function calcShipping(
  subtotal: number,
  items:    CartItem[] = [],
  city      = "",
  province  = "",
  country   = "Pakistan",
): number {
  if (subtotal === 0) return 0;

  const zone = resolveZone(city, province, country);

  const fees: number[] = [];
  for (const item of items) {
    const p = item.product ?? item.products;
    const zones = p?.shippingZones ?? p?.shipping_zones;
    if (!zones) continue;
    const fee = productFee(zones, zone);
    if (fee !== null) fees.push(fee);
  }

  if (fees.length > 0) {
    return Math.max(...fees);
  }

  if (zone === "city") return 0;
  if (subtotal > 20_000) return 800;
  return 1_200;
}

export function shippingZoneLabel(zone: "city" | "province" | "country" | "international"): string {
  return {
    city:          "Same city (Gujranwala)",
    province:      "Within Punjab",
    country:       "Nationwide",
    international: "International",
  }[zone];
}
