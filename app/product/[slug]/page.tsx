import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/products";
import { getUser } from "@/lib/auth/session";
import { ProductDetailClient } from "./ProductDetailClient";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `${slug} — Asif Brothers`,
    description: `View specifications and price for ${slug} from Asif Brothers.`,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);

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
      recentlyViewed={[]}
    />
  );
}
