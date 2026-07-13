import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/products";
import { getUser } from "@/lib/auth/session";
import { ProductDetailClient } from "./ProductDetailClient";
import type { Metadata } from "next";

type Props = {
  params: { slug: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: `${params.slug} Asif Brothers`,
    description: `View specifications and price for ${params.slug} from Asif Brothers.`,
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProductBySlug(params.slug);
  
  if (!p) {
    notFound();
  }

  const [related, user] = await Promise.all([
    getRelatedProducts(p.categoryId ?? "", p.id),
    getUser(),
  ]);

  return (
    <ProductDetailClient
      p={p}
      related={related}
      signedIn={!!user}
      recentlyViewed={[]} // For now, empty array; could be populated on client
    />
  );
}
