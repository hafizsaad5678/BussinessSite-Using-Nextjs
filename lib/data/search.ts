"use server";

import { db } from "@/lib/db";
import { products } from "@/lib/schema";
import { or, ilike, eq, and } from "drizzle-orm";

export type SearchHit = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  price_pkr: number;
  discount_price_pkr: number | null;
  cover_image_url: string | null;
};

export async function searchProducts(query: string): Promise<SearchHit[]> {
  if (!query.trim()) return [];

  const q = `%${query.trim()}%`;

  const rows = await db.query.products.findMany({
    where: and(
      eq(products.isActive, true),
      or(ilike(products.name, q), ilike(products.brand, q)),
    ),
    columns: {
      id: true,
      slug: true,
      name: true,
      brand: true,
      pricePkr: true,
      discountPricePkr: true,
      coverImageUrl: true,
    },
    limit: 8,
  });

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    brand: r.brand,
    price_pkr: Number(r.pricePkr),
    discount_price_pkr: r.discountPricePkr ? Number(r.discountPricePkr) : null,
    cover_image_url: r.coverImageUrl,
  }));
}
