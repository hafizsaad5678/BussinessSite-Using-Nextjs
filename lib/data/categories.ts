import { db } from "@/lib/db";
import { categories, products } from "@/lib/schema";
import { eq, asc } from "drizzle-orm";
import { unstable_cache } from "next/cache";

export const getActiveCategories = unstable_cache(
  async () => {
    return db.query.categories.findMany({
      where: eq(categories.isActive, true),
      orderBy: [asc(categories.sortOrder)],
    });
  },
  ["categories_active"],
  { revalidate: 300 },
);

export const getCategoriesWithCount = unstable_cache(
  async () => {
    return db.query.categories.findMany({
      where: eq(categories.isActive, true),
      with: { products: { columns: { id: true } } },
      orderBy: [asc(categories.sortOrder)],
    });
  },
  ["categories_with_count"],
  { revalidate: 300 },
);

export async function getCategoryWithProducts(slug: string) {
  const cat = await db.query.categories.findFirst({
    where: eq(categories.slug, slug),
  });
  if (!cat || !cat.isActive) return null;

  const prods = await db.query.products.findMany({
    where: eq(products.categoryId, cat.id),
  });

  return { cat, products: prods };
}

export async function getAllCategoriesAdmin() {
  return db.query.categories.findMany({
    with: { products: { columns: { id: true } } },
    orderBy: [asc(categories.sortOrder)],
  });
}
