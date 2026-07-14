"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingCart, Heart, GitCompareArrows, Truck, ShieldCheck, Zap, Star } from "lucide-react";
import { toast } from "sonner";
import { formatPKR } from "@/lib/format";
import { ImageGallery } from "@/components/site/ImageGallery";
import { ReviewsSection } from "@/components/site/ReviewsSection";
import { ProductCard, type ProductCardData } from "@/components/site/ProductCard";
import { addToCart, addToWishlist } from "@/lib/data/cart-actions";
import { addToCompare } from "@/lib/compare";
import { notifyCartChange } from "@/hooks/use-cart-count";

export function ProductDetailClient({ p, related, signedIn, recentlyViewed }: any) {
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  // Derived values
  const hasDiscount =
    p.discountPricePkr != null && Number(p.discountPricePkr) < Number(p.pricePkr);
  const price = hasDiscount ? Number(p.discountPricePkr) : Number(p.pricePkr);
  const fallback = ""; // Add logic for fallback image if needed based on category
  const cover = p.coverImageUrl || fallback;

  const galleryImages = (() => {
    const extras: { url: string; alt: string | null }[] = (p.images ?? [])
      .slice()
      .map((img: any) => ({ url: img.url, alt: img.alt }));
    if (extras.length > 0) return extras;
    if (cover) return [{ url: cover, alt: p.name }];
    return [];
  })();

  const reviews = p.reviews ?? [];
  const avgRating = reviews.length ? reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length : 0;

  const deliveryMin = new Date();
  deliveryMin.setDate(deliveryMin.getDate() + 3);
  const deliveryMax = new Date();
  deliveryMax.setDate(deliveryMax.getDate() + 7);
  const fmtDate = (d: Date) =>
    d.toLocaleDateString("en-PK", { weekday: "short", day: "numeric", month: "short" });

  async function handleAddToCart() {
    setAdding(true);
    const result = await addToCart(p.id, qty);
    setAdding(false);
    
    if (result?.error === "unauthenticated") {
      toast.info("Please sign in to add to cart");
      window.location.href = "/auth?redirect=" + encodeURIComponent("/product/" + p.slug);
      return;
    }
    
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Added to cart");
      // Re-fetch count and notify header badge
      fetch("/api/cart/count")
        .then((r) => r.json())
        .then((data) => notifyCartChange(data.count ?? 0))
        .catch(() => {});
    }
  }

  async function handleAddToWishlist() {
    const result = await addToWishlist(p.id);
    if (result?.error === "unauthenticated") {
      toast.info("Please sign in to save items");
      return;
    }
    if (result?.error) {
      if (result.error.includes("Already")) {
        toast.info(result.error);
      } else {
        toast.error(result.error);
      }
    } else {
      toast.success("Saved to wishlist");
    }
  }

  function handleCompare() {
    const added = addToCompare({
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      price_pkr: Number(p.pricePkr),
      discount_price_pkr: p.discountPricePkr ? Number(p.discountPricePkr) : null,
      cover_image_url: p.coverImageUrl,
      capacity_liters: p.capacityLiters,
      warranty_months: p.warrantyMonths,
      stock: p.stock,
      energy_rating: p.energyRating,
      category_name: p.category?.name ?? null,
    });
    if (added) toast.success("Added to comparison visit /compare to compare");
    else toast.info("Already in comparison list or list is full (max 3)");
  }

  const specs = p.specifications as Record<string, any>;

  return (
    <div className="container-page py-8">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to shop
      </Link>

      <div className="grid lg:grid-cols-2 gap-12 items-start">
        <div className="lg:sticky lg:top-20">
          <ImageGallery images={galleryImages} productName={p.name} />
        </div>

        <div className="space-y-6">
          <div>
            <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
              {p.brand} · {p.category?.name}
            </div>
            <h1 className="text-display text-4xl md:text-5xl">{p.name}</h1>
            <p className="mt-3 text-muted-foreground">{p.shortDescription}</p>
            <div
              className={`inline-block mt-3 px-3 py-1.5 rounded-md text-sm font-medium ${
                p.stock <= 0
                  ? "bg-destructive/10 text-destructive"
                  : p.stock < 5
                  ? "bg-destructive/10 text-destructive"
                  : "bg-success/10 text-success"
              }`}
            >
              {p.stock <= 0
                ? "Out of stock"
                : p.stock < 5
                ? `Low Stock: Only ${p.stock} remaining`
                : `${p.stock} in stock`}
            </div>
          </div>

          {reviews.length > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <div className="flex text-copper">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${i < Math.round(avgRating) ? "fill-current" : ""}`}
                  />
                ))}
              </div>
              <span className="text-muted-foreground">
                {avgRating.toFixed(1)} · {reviews.length} reviews
              </span>
            </div>
          )}

          <div className="flex items-baseline gap-3 py-4 border-y border-border">
            <span className="text-3xl font-semibold">{formatPKR(price)}</span>
            {hasDiscount && (
              <>
                <span className="text-base text-muted-foreground line-through">
                  {formatPKR(p.pricePkr)}
                </span>
                <span className="ml-2 rounded bg-copper/15 text-copper px-2 py-0.5 text-xs font-semibold">
                  SAVE {Math.round((1 - price / Number(p.pricePkr)) * 100)}%
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-md border border-input">
              <button
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                −
              </button>
              <span className="px-4 py-2 text-sm font-medium">{qty}</span>
              <button
                onClick={() => setQty(Math.min(p.stock, qty + 1))}
                className="px-3 py-2 text-muted-foreground hover:text-foreground"
              >
                +
              </button>
            </div>
            <button
              disabled={adding || p.stock <= 0}
              onClick={handleAddToCart}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-5 py-3 text-sm font-medium disabled:opacity-50"
            >
              <ShoppingCart className="h-4 w-4" />
              {p.stock <= 0 ? "Out of stock" : adding ? "Adding..." : "Add to cart"}
            </button>
            <button
              onClick={handleAddToWishlist}
              className="grid h-11 w-11 place-items-center rounded-md border border-input text-muted-foreground hover:text-copper hover:border-copper"
              aria-label="Save to wishlist"
            >
              <Heart className="h-4 w-4" />
            </button>
            <button
              onClick={handleCompare}
              className="grid h-11 w-11 place-items-center rounded-md border border-input text-muted-foreground hover:text-copper hover:border-copper"
              aria-label="Add to comparison"
              title="Compare"
            >
              <GitCompareArrows className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2.5 rounded-md border border-border bg-secondary/40 px-4 py-3 text-sm">
            <Truck className="h-4 w-4 text-copper shrink-0" />
            <span>
              <span className="font-medium text-foreground">Estimated delivery: </span>
              <span className="text-muted-foreground">
                {fmtDate(deliveryMin)} – {fmtDate(deliveryMax)}
              </span>
            </span>
          </div>

          <ul className="grid grid-cols-3 gap-3 text-xs text-center">
            <li className="surface-card p-3">
              <ShieldCheck className="h-5 w-5 mx-auto mb-1 text-copper" />
              {p.warrantyMonths
                ? `${Math.round(p.warrantyMonths / 12)}-year warranty`
                : "Warranty"}
            </li>
            <li className="surface-card p-3">
              <Truck className="h-5 w-5 mx-auto mb-1 text-copper" />
              Nationwide delivery
            </li>
            <li className="surface-card p-3">
              <Zap className="h-5 w-5 mx-auto mb-1 text-copper" />
              {p.energyRating ?? "Efficient"}
            </li>
          </ul>

          <div className="surface-card p-6 space-y-4">
            <h3 className="text-display text-xl">Description</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{p.description}</p>
          </div>

          {specs && Object.keys(specs).length > 0 && (
            <div className="surface-card p-6">
              <h3 className="text-display text-xl mb-4">Specifications</h3>
              <dl className="grid grid-cols-2 gap-y-3 text-sm">
                {p.capacityLiters && (
                  <>
                    <dt className="text-muted-foreground">Capacity</dt>
                    <dd>{p.capacityLiters} L</dd>
                  </>
                )}
                {p.warrantyMonths && (
                  <>
                    <dt className="text-muted-foreground">Warranty</dt>
                    <dd>{p.warrantyMonths} months</dd>
                  </>
                )}
                {p.sku && (
                  <>
                    <dt className="text-muted-foreground">SKU</dt>
                    <dd>{p.sku}</dd>
                  </>
                )}
                {Object.entries(specs).map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-muted-foreground capitalize">{k.replace(/_/g, " ")}</dt>
                    <dd>{Array.isArray(v) ? v.join(", ") : String(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <ReviewsSection
            productId={p.id}
            productSlug={p.slug}
            reviews={reviews}
            signedIn={signedIn}
          />
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
            Often paired with
          </div>
          <h2 className="text-display text-2xl mb-6">Frequently bought together</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((r: any) => (
              <ProductCard
                key={r.id}
                p={r as unknown as ProductCardData}
              />
            ))}
          </div>
        </section>
      )}

      {recentlyViewed.length > 0 && (
        <section className="mt-16 pt-10 border-t border-border">
          <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
            Your history
          </div>
          <h2 className="text-display text-2xl mb-6">Recently viewed</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentlyViewed.map((r: any) => (
              <ProductCard key={r.id} p={r as unknown as ProductCardData} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
