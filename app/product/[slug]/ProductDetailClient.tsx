"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";
import { toast } from "sonner";
import { ImageGallery } from "@/components/site/ImageGallery";
import { ReviewsSection } from "@/components/site/ReviewsSection";
import { ProductPurchasePanel } from "@/components/product/ProductPurchasePanel";
import { ProductSpecifications } from "@/components/product/ProductSpecifications";
import { RelatedProductsSection } from "@/components/product/RelatedProductsSection";
import { addToCart, addToWishlist } from "@/lib/data/cart-actions";
import { addToCompare } from "@/lib/compare";
import { notifyCartChange } from "@/hooks/use-cart-count";

export function ProductDetailClient({ p, related, signedIn, recentlyViewed }: any) {
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  const hasDiscount =
    p.discountPricePkr != null && Number(p.discountPricePkr) < Number(p.pricePkr);
  const price = hasDiscount ? Number(p.discountPricePkr) : Number(p.pricePkr);
  const cover = p.coverImageUrl || "";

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
                p.stock <= 0 || p.stock < 5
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
                  <Star key={i} className={`h-4 w-4 ${i < Math.round(avgRating) ? "fill-current" : ""}`} />
                ))}
              </div>
              <span className="text-muted-foreground">
                {avgRating.toFixed(1)} · {reviews.length} reviews
              </span>
            </div>
          )}

          <ProductPurchasePanel
            price={price}
            originalPrice={Number(p.pricePkr)}
            hasDiscount={hasDiscount}
            stock={p.stock}
            qty={qty}
            onQtyChange={setQty}
            adding={adding}
            onAddToCart={handleAddToCart}
            onAddToWishlist={handleAddToWishlist}
            onCompare={handleCompare}
            warrantyMonths={p.warrantyMonths}
            energyRating={p.energyRating}
          />

          <ProductSpecifications
            description={p.description}
            specifications={p.specifications as Record<string, any>}
            capacityLiters={p.capacityLiters}
            warrantyMonths={p.warrantyMonths}
            sku={p.sku}
          />

          <ReviewsSection productId={p.id} productSlug={p.slug} reviews={reviews} signedIn={signedIn} />
        </div>
      </div>

      <RelatedProductsSection eyebrow="Often paired with" title="Frequently bought together" products={related} />
      <RelatedProductsSection eyebrow="Your history" title="Recently viewed" products={recentlyViewed} bordered />
    </div>
  );
}
