import { db } from "@/lib/db";
import { products } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { WriteReviewClient } from "@/components/site/WriteReviewClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Write a Review Asif Brothers",
};

export default async function WriteReviewPage() {
  const activeProducts = await db.query.products.findMany({
    where: eq(products.isActive, true),
    columns: { id: true, name: true },
  });

  return <WriteReviewClient products={activeProducts} />;
}
