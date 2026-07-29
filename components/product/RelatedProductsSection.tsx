import { ProductCard, type ProductCardData } from "@/components/site/ProductCard";

type Props = {
  title: string;
  eyebrow: string;
  products: ProductCardData[];
  bordered?: boolean;
};

/** Reused for both "Frequently bought together" and "Recently viewed" product rails. */
export function RelatedProductsSection({ title, eyebrow, products, bordered = false }: Props) {
  if (products.length === 0) return null;

  return (
    <section className={bordered ? "mt-16 pt-10 border-t border-border" : "mt-20"}>
      <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">{eyebrow}</div>
      <h2 className="text-display text-2xl mb-6">{title}</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {products.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
    </section>
  );
}
