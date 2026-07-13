import { getAllProducts } from "@/lib/data/products";
import { getActiveCategories } from "@/lib/data/categories";
import type { Metadata } from "next";
import { ShopClient } from "@/components/shop/ShopClient";

export const metadata: Metadata = {
  title: "Shop Geysers — Asif Brothers",
  description:
    "Browse all electric, gas, instant and solar geysers from Asif Brothers. Filter by category, price, and capacity.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const [products, cats] = await Promise.all([
    getAllProducts(),
    getActiveCategories(),
  ]);

  return <ShopClient products={products} cats={cats} searchParams={searchParams} />;
}
