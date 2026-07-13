import { db } from "@/lib/db";
import { products, categories, productImages, reviews } from "@/lib/schema";
import { eq, and, desc, asc } from "drizzle-orm";
import { unstable_cache } from "next/cache";

// ─── Get all active products (shop page) ─────────────────────────────────────

export const getAllProducts = unstable_cache(
  async () => {
    return db.query.products.findMany({
      where: eq(products.isActive, true),
      with: {
        category: { columns: { slug: true, name: true } },
      },
      orderBy: [desc(products.createdAt)],
    });
  },
  ["products_all"],
  { revalidate: 300 },
);

// ─── Get featured products (home page) ───────────────────────────────────────

export const getFeaturedProducts = unstable_cache(
  async () => {
    return db.query.products.findMany({
      where: and(eq(products.isActive, true), eq(products.isFeatured, true)),
      with: {
        category: { columns: { slug: true, name: true } },
      },
      orderBy: [desc(products.createdAt)],
      limit: 8,
    });
  },
  ["products_featured"],
  { revalidate: 300 },
);

// ─── Get product by slug (product detail page) ───────────────────────────────

export async function getProductBySlug(slug: string) {
  return db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.isActive, true)),
    with: {
      category: true,
      images: { orderBy: [asc(productImages.sortOrder)] },
      reviews: {
        where: eq(reviews.isApproved, true),
        orderBy: [desc(reviews.createdAt)],
      },
    },
  });
}

// ─── Get related products ─────────────────────────────────────────────────────

export async function getRelatedProducts(categoryId: string, excludeId: string) {
  if (!categoryId) return [];
  return db.query.products.findMany({
    where: and(
      eq(products.categoryId, categoryId),
      eq(products.isActive, true),
    ),
    with: { category: { columns: { slug: true } } },
    limit: 4,
  });
}

// ─── Admin: get all products ──────────────────────────────────────────────────

export async function getAdminProducts() {
  return db.query.products.findMany({
    with: {
      category: { columns: { id: true, name: true, slug: true } },
    },
    orderBy: [desc(products.createdAt)],
  });
}
