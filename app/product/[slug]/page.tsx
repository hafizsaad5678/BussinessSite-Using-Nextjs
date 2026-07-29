import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/products";
import { getUser } from "@/lib/auth/session";
import { ProductDetailClient } from "./ProductDetailClient";
import { BRAND } from "@/lib/config";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);

  if (!p) {
    return { title: `Product not found — ${BRAND.name}` };
  }

  const title = `${p.name} — ${BRAND.name}`;
  const description =
    p.shortDescription || p.description || `View specifications and price for ${p.name} from ${BRAND.name}.`;
  const images = p.coverImageUrl ? [{ url: p.coverImageUrl }] : undefined;

  return {
    title,
    description,
    openGraph: { title, description, images, type: "website" },
    twitter: { card: "summary_large_image", title, description, images: p.coverImageUrl ? [p.coverImageUrl] : undefined },
    alternates: { canonical: `/product/${slug}` },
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

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.shortDescription || p.description || undefined,
    image: p.coverImageUrl || undefined,
    sku: p.sku,
    brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: p.discountPricePkr ?? p.pricePkr,
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailClient
        p={p}
        related={related}
        signedIn={!!user}
        recentlyViewed={[]}
      />
    </>
  );
}
