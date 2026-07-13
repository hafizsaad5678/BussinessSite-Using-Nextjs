import { getFeaturedProducts } from "@/lib/data/products";
import { getActiveCategories } from "@/lib/data/categories";
import { getApprovedReviews } from "@/lib/data/reviews";
import type { Metadata } from "next";
import { HomeContent } from "@/components/site/HomeContent";

export const metadata: Metadata = {
  title: "Asif Brothers — Premium Geysers for Pakistan",
  description:
    "Shop electric, gas, instant and solar geysers from Asif Brothers. Trusted by Pakistani families since 1998.",
  openGraph: {
    title: "Asif Brothers Premium Geysers for Pakistan",
    description: "Shop electric, gas, instant and solar geysers from Asif Brothers.",
  },
};

export default async function HomePage() {
  const [featured, categories, reviews] = await Promise.all([
    getFeaturedProducts(),
    getActiveCategories(),
    getApprovedReviews(),
  ]);

  return (
    <HomeContent
      featured={featured}
      categories={categories}
      reviews={reviews}
    />
  );
}
