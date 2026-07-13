"use server";

import { db } from "@/lib/db";
import { products } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getUser } from "@/lib/auth/session";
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
  const user = await getUser();
  if (!user || user.role !== "admin") return { error: "Unauthorized" };

  try {
    if (input.id) {
      await db
        .update(products)
        .set({
          name: input.name,
          slug: input.slug,
          sku: input.sku,
          brand: input.brand,
          categoryId: input.categoryId,
          shortDescription: input.shortDescription,
          description: input.description,
          pricePkr: input.pricePkr,
          discountPricePkr: input.discountPricePkr,
          stock: input.stock,
          lowStockThreshold: input.lowStockThreshold,
          capacityLiters: input.capacityLiters,
          warrantyMonths: input.warrantyMonths,
          energyRating: input.energyRating,
          coverImageUrl: input.coverImageUrl,
          isActive: input.isActive,
          isFeatured: input.isFeatured,
          specifications: input.specifications,
          shippingZones: input.shippingZones,
          updatedAt: new Date(),
        })
        .where(eq(products.id, input.id));
    } else {
      await db.insert(products).values({
        name: input.name,
        slug: input.slug,
        sku: input.sku,
        brand: input.brand,
        categoryId: input.categoryId,
        shortDescription: input.shortDescription,
        description: input.description,
        pricePkr: input.pricePkr,
        discountPricePkr: input.discountPricePkr,
        stock: input.stock,
        lowStockThreshold: input.lowStockThreshold,
        capacityLiters: input.capacityLiters,
        warrantyMonths: input.warrantyMonths,
        energyRating: input.energyRating,
        coverImageUrl: input.coverImageUrl,
        isActive: input.isActive,
        isFeatured: input.isFeatured,
        specifications: input.specifications,
        shippingZones: input.shippingZones,
      });
    }
    return { ok: true };
  } catch (err: any) {
    return { error: err.message ?? "Failed to save product" };
  }
}
