import { notFound } from "next/navigation";
import Link from "next/link";
import { getCategoryWithProducts } from "@/lib/data/categories";
import { ProductCard, type ProductCardData } from "@/components/site/ProductCard";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `${slug} geysers — Asif Brothers`,
    description: `Shop ${slug} geysers from Asif Brothers.`,
  };
}

const catImg: Record<string, string> = {
  electric: "/product-electric.jpg",
  gas: "/product-gas.jpg",
  instant: "/product-instant.jpg",
  solar: "/product-solar.jpg",
};

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const data = await getCategoryWithProducts(slug);

  if (!data) {
    notFound();
  }

  const { cat, products } = data;

  return (
    <section className="container-page py-12 md:py-16">
      <Link href="/categories" className="text-sm text-muted-foreground hover:text-foreground">
        ← All categories
      </Link>
      <div className="my-6">
        <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
          Category
        </div>
        <h1 className="text-display text-4xl md:text-5xl mb-3">{cat.name}</h1>
        <p className="text-muted-foreground max-w-2xl">{cat.description}</p>
      </div>
      {products.length === 0 ? (
        <p className="text-muted-foreground">No products in this category yet.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} p={p as unknown as ProductCardData} fallbackImg={catImg[slug]} />
          ))}
        </div>
      )}
    </section>
  );
}

