import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { products, categories } from "@/lib/schema";
import { eq } from "drizzle-orm";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

const STATIC_ROUTES = [
  "",
  "/shop",
  "/about",
  "/faq",
  "/contact",
  "/privacy",
  "/terms",
  "/returns",
  "/shipping",
  "/warranty",
  "/track",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [productRows, categoryRows] = await Promise.all([
    db.query.products.findMany({
      where: eq(products.isActive, true),
      columns: { slug: true, updatedAt: true },
    }),
    db.query.categories.findMany({
      where: eq(categories.isActive, true),
      columns: { slug: true },
    }),
  ]);

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((path) => ({
    url: `${appUrl}${path}`,
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.6,
  }));

  const productEntries: MetadataRoute.Sitemap = productRows.map((p) => ({
    url: `${appUrl}/product/${p.slug}`,
    lastModified: p.updatedAt ?? undefined,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const categoryEntries: MetadataRoute.Sitemap = categoryRows.map((c) => ({
    url: `${appUrl}/shop?category=${c.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticEntries, ...categoryEntries, ...productEntries];
}
