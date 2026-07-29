"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { ProductCard, type ProductCardData } from "@/components/site/ProductCard";
import { catImg } from "@/lib/cat-images";

type FeaturedProduct = ProductCardData & { category?: { slug?: string } | null };

export function HomeFeaturedProducts({ featured }: { featured: FeaturedProduct[] }) {
  const [featuredRef, featuredApi] = useEmblaCarousel({ align: "start", loop: false });

  return (
    <section className="bg-steel/30 border-y border-border">
      <div className="container-page py-16 md:py-24">
        <div className="flex items-end justify-between mb-10 gap-6">
          <div>
            <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
              Bestsellers
            </div>
            <h2 className="text-display text-3xl md:text-4xl">Featured geysers</h2>
          </div>
          <Link
            href="/shop"
            className="text-sm text-muted-foreground hover:text-copper inline-flex items-center gap-1"
          >
            Shop all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {featured.length > 3 ? (
          <div className="relative max-w-6xl mx-auto">
            <div className="overflow-hidden" ref={featuredRef}>
              <div className="flex gap-8 touch-pan-y">
                {featured.map((p) => (
                  <div key={p.id} className="flex-[0_0_100%] md:flex-[0_0_calc(33.333%-1.33rem)] min-w-0 pb-4">
                    <ProductCard p={p} fallbackImg={catImg[p.category?.slug ?? ""]} />
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => featuredApi?.scrollPrev()}
              aria-label="Previous featured product"
              className="absolute top-[40%] -left-4 md:-left-12 -translate-y-1/2 h-10 w-10 rounded-full bg-white border border-slate-200 text-copper flex items-center justify-center hover:bg-copper hover:text-white hover:border-copper transition-all duration-200 z-10 shadow-md"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => featuredApi?.scrollNext()}
              aria-label="Next featured product"
              className="absolute top-[40%] -right-4 md:-right-12 -translate-y-1/2 h-10 w-10 rounded-full bg-white border border-slate-200 text-copper flex items-center justify-center hover:bg-copper hover:text-white hover:border-copper transition-all duration-200 z-10 shadow-md"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {featured.map((p) => (
              <ProductCard key={p.id} p={p} fallbackImg={catImg[p.category?.slug ?? ""]} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
