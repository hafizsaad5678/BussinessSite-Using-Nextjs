"use server";

import { db } from "@/lib/db";
import { products } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { requireAdminAction } from "@/lib/auth/session";
import { saveProductSchema } from "@/lib/validation/admin";
import type { ShippingZones } from "@/lib/shipping";

type SaveProductInput = {
  id?: string;
  name: string;
  slug: string;
  sku: string;
  brand: string | null;
  categoryId: string | null;
  shortDescription: string | null;
  description: string | null;
  pricePkr: string;
  discountPricePkr: string | null;
  stock: number;
  lowStockThreshold: number;
  capacityLiters: number | null;
  warrantyMonths: number | null;
  energyRating: string | null;
  coverImageUrl: string | null;
  isActive: boolean;
  isFeatured: boolean;
  specifications: Record<string, string>;
  shippingZones: ShippingZones | null;
};

export async function saveProduct(input: SaveProductInput) {
  const authError = await requireAdminAction();
  if (authError) return authError;

  const parsed = saveProductSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid product data" };
  }
  const data = parsed.data;

  try {
    if (data.id) {
      await db
        .update(products)
        .set({
          name: data.name,
          slug: data.slug,
          sku: data.sku,
          brand: data.brand ?? null,
          categoryId: data.categoryId ?? null,
          shortDescription: data.shortDescription ?? null,
          description: data.description ?? null,
          pricePkr: String(data.pricePkr),
          discountPricePkr: data.discountPricePkr != null ? String(data.discountPricePkr) : null,
          stock: data.stock,
          lowStockThreshold: data.lowStockThreshold,
          capacityLiters: data.capacityLiters ?? null,
          warrantyMonths: data.warrantyMonths ?? null,
          energyRating: data.energyRating ?? null,
          coverImageUrl: data.coverImageUrl ?? null,
          isActive: data.isActive,
          isFeatured: data.isFeatured,
          specifications: data.specifications,
          shippingZones: data.shippingZones,
          updatedAt: new Date(),
        })
        .where(eq(products.id, data.id));
    } else {
      await db.insert(products).values({
        name: data.name,
        slug: data.slug,
        sku: data.sku,
        brand: data.brand ?? null,
        categoryId: data.categoryId ?? null,
        shortDescription: data.shortDescription ?? null,
        description: data.description ?? null,
        pricePkr: String(data.pricePkr),
        discountPricePkr: data.discountPricePkr != null ? String(data.discountPricePkr) : null,
        stock: data.stock,
        lowStockThreshold: data.lowStockThreshold,
        capacityLiters: data.capacityLiters ?? null,
        warrantyMonths: data.warrantyMonths ?? null,
        energyRating: data.energyRating ?? null,
        coverImageUrl: data.coverImageUrl ?? null,
        isActive: data.isActive,
        isFeatured: data.isFeatured,
        specifications: data.specifications,
        shippingZones: data.shippingZones,
      });
    }
    return { ok: true };
  } catch (err: any) {
    return { error: err.message ?? "Failed to save product" };
  }
}
