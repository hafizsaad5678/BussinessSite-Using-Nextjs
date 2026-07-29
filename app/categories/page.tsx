import Link from "next/link";
import Image from "next/image";
import { getCategoriesWithCount } from "@/lib/data/categories";
import { catImg } from "@/lib/cat-images";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Categories — Asif Brothers",
  description: "Browse geysers by type: electric, gas, instant, and solar.",
};



export default async function CategoriesPage() {
  const cats = await getCategoriesWithCount();

  return (
    <section className="container-page py-12 md:py-16">
      <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
        Categories
      </div>
      <h1 className="text-display text-4xl md:text-5xl mb-3">Find your geyser type</h1>
      <p className="text-muted-foreground max-w-2xl mb-10">
        Each category is engineered for a different home setup. Not sure?{" "}
        <Link href="/contact" className="text-copper underline">
          Ask us.
        </Link>
      </p>
      <div className="grid sm:grid-cols-2 gap-6">
        {cats.map((c: any) => (
          <Link
            key={c.id}
            href={`/categories/${c.slug}`}
            className="surface-card overflow-hidden grid md:grid-cols-[40%_1fr] group hover:shadow-[var(--shadow-elevated)] transition"
          >
            <div className="aspect-square md:aspect-auto bg-steel/40 overflow-hidden relative">
              <Image
                src={catImg[c.slug]}
                alt={c.name}
                fill
                sizes="(min-width: 768px) 40vw, 100vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-6 space-y-4 flex flex-col">
              <h2 className="text-display text-2xl group-hover:text-copper transition-colors">
                {c.name}
              </h2>
              <div>
                <span className="inline-flex items-center rounded-full bg-copper/10 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-copper uppercase group-hover:bg-copper group-hover:text-white transition-colors">
                  {c.products?.length ?? 0} Products
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{c.description}</p>
              <div className="text-sm text-copper font-medium mt-auto pt-2">
                Browse {c.name} →
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
