import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { catImg } from "@/lib/cat-images";

type Category = { id: string; slug: string; name: string; description?: string | null };

export function HomeCategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <section className="container-page py-16 md:py-24">
      <div className="flex items-end justify-between mb-10 gap-6">
        <div>
          <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
            Categories
          </div>
          <h2 className="text-display text-3xl md:text-4xl">Choose your heat source</h2>
        </div>
        <Link
          href="/categories"
          className="text-sm text-muted-foreground hover:text-copper transition-colors inline-flex items-center gap-1"
        >
          All <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/categories/${c.slug}`}
            className="surface-card overflow-hidden group hover:shadow-[var(--shadow-elevated)] transition-all hover:-translate-y-1"
          >
            <div className="aspect-[4/3] bg-steel/40 overflow-hidden relative">
              <Image
                src={catImg[c.slug]}
                alt={c.name}
                fill
                sizes="(min-width: 1024px) 33vw, 100vw"
                className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
            <div className="p-6 relative bg-card">
              <h3 className="text-display text-2xl mb-2 group-hover:text-copper transition-colors">
                {c.name}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-2">{c.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
