"use client";

import Link from "next/link";
import Image from "next/image";
import { formatPKR } from "@/lib/format";
import { useState } from "react";
import { toast } from "sonner";
import { ShoppingCart } from "lucide-react";
import { addToCart } from "@/lib/data/cart-actions";
import { notifyCartChange } from "@/hooks/use-cart-count";

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  pricePkr: number | string;
  discountPricePkr: number | string | null;
  coverImageUrl: string | null;
  capacityLiters: number | null;
  warrantyMonths: number | null;
  stock: number;
};

export function ProductCard({
  p,
  fallbackImg,
}: {
  p: ProductCardData;
  fallbackImg?: string;
}) {
  const [adding, setAdding] = useState(false);

  const price = Number(p.pricePkr);
  const discountPrice = p.discountPricePkr ? Number(p.discountPricePkr) : null;
  const hasDiscount = discountPrice != null && discountPrice < price;
  const off = hasDiscount ? Math.round((1 - discountPrice / price) * 100) : 0;
  const img = p.coverImageUrl || fallbackImg;

  async function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    setAdding(true);
    const result = await addToCart(p.id, 1);
    setAdding(false);
    if (result?.error === "unauthenticated") {
      window.location.href = "/auth?redirect=" + encodeURIComponent("/product/" + p.slug);
      return;
    }
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Added to cart");
      fetch("/api/cart/count")
        .then((r) => r.json())
        .then((data) => notifyCartChange(data.count ?? 0))
        .catch(() => {});
    }
  }

  return (
    <div className="group surface-card flex flex-col h-full overflow-hidden transition-all hover:shadow-[var(--shadow-elevated)] hover:-translate-y-0.5">
      <Link href={`/product/${p.slug}`} className="flex-1 flex flex-col focus:outline-none">
        <div className="relative aspect-square bg-steel/40 overflow-hidden shrink-0">
          {img ? (
            <Image
              src={img}
              alt={p.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-muted-foreground text-xs">
              No image
            </div>
          )}
          {hasDiscount && (
            <span className="absolute top-3 left-3 rounded-full bg-copper px-2.5 py-1 text-[11px] font-semibold text-copper-foreground">
              -{off}%
            </span>
          )}
          {p.stock <= 0 && (
            <span className="absolute top-3 right-3 rounded-full bg-destructive px-2.5 py-1 text-[11px] font-semibold text-destructive-foreground">
              Out of stock
            </span>
          )}
        </div>

        <div className="p-4 flex flex-col flex-1">
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">
            {p.brand}
          </div>
          <h3 className="text-display text-lg leading-tight group-hover:text-copper transition-colors line-clamp-2">
            {p.name}
          </h3>

          <div className="text-xs text-muted-foreground flex gap-3 mt-3 mb-4">
            {p.capacityLiters ? <span>{p.capacityLiters}L</span> : null}
            {p.warrantyMonths ? (
              <span>{Math.round(p.warrantyMonths / 12)}yr warranty</span>
            ) : null}
          </div>

          <div className="flex items-baseline gap-2 pt-3 border-t border-border mt-auto">
            {hasDiscount ? (
              <>
                <span className="text-lg font-semibold text-foreground">
                  {formatPKR(discountPrice!)}
                </span>
                <span className="text-xs text-muted-foreground line-through">
                  {formatPKR(price)}
                </span>
              </>
            ) : (
              <span className="text-lg font-semibold text-foreground">
                {formatPKR(price)}
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className="px-4 pb-4 pt-1">
        <button
          onClick={handleAdd}
          disabled={adding || p.stock <= 0}
          className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-secondary/80 hover:bg-copper hover:text-copper-foreground px-4 py-2.5 text-sm font-medium transition-colors disabled:opacity-50 disabled:hover:bg-secondary/80 disabled:hover:text-foreground"
        >
          <ShoppingCart className="h-4 w-4" />
          {p.stock <= 0 ? "Out of stock" : adding ? "Adding..." : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
