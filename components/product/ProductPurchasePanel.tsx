"use client";

import { ShoppingCart, Heart, GitCompareArrows, Truck, ShieldCheck, Zap } from "lucide-react";
import { formatPKR } from "@/lib/format";
import { PrimaryButton } from "@/components/ui/primary-button";

function formatDeliveryDate(d: Date) {
  return d.toLocaleDateString("en-PK", { weekday: "short", day: "numeric", month: "short" });
}

type Props = {
  price: number;
  originalPrice: number;
  hasDiscount: boolean;
  stock: number;
  qty: number;
  onQtyChange: (qty: number) => void;
  adding: boolean;
  onAddToCart: () => void;
  onAddToWishlist: () => void;
  onCompare: () => void;
  warrantyMonths: number | null;
  energyRating: string | null;
};

/** Price, quantity stepper, and add-to-cart/wishlist/compare actions on the product page. */
export function ProductPurchasePanel({
  price,
  originalPrice,
  hasDiscount,
  stock,
  qty,
  onQtyChange,
  adding,
  onAddToCart,
  onAddToWishlist,
  onCompare,
  warrantyMonths,
  energyRating,
}: Props) {
  const deliveryMin = new Date();
  deliveryMin.setDate(deliveryMin.getDate() + 3);
  const deliveryMax = new Date();
  deliveryMax.setDate(deliveryMax.getDate() + 7);

  return (
    <>
      <div className="flex items-baseline gap-3 py-4 border-y border-border">
        <span className="text-3xl font-semibold">{formatPKR(price)}</span>
        {hasDiscount && (
          <>
            <span className="text-base text-muted-foreground line-through">{formatPKR(originalPrice)}</span>
            <span className="ml-2 rounded bg-copper/15 text-copper px-2 py-0.5 text-xs font-semibold">
              SAVE {Math.round((1 - price / originalPrice) * 100)}%
            </span>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center rounded-md border border-input">
          <button onClick={() => onQtyChange(Math.max(1, qty - 1))} className="px-3 py-2 text-muted-foreground hover:text-foreground">
            −
          </button>
          <span className="px-4 py-2 text-sm font-medium">{qty}</span>
          <button onClick={() => onQtyChange(Math.min(stock, qty + 1))} className="px-3 py-2 text-muted-foreground hover:text-foreground">
            +
          </button>
        </div>
        <PrimaryButton disabled={adding || stock <= 0} onClick={onAddToCart} className="flex-1">
          <ShoppingCart className="h-4 w-4" />
          {stock <= 0 ? "Out of stock" : adding ? "Adding..." : "Add to cart"}
        </PrimaryButton>
        <button
          onClick={onAddToWishlist}
          className="grid h-11 w-11 place-items-center rounded-md border border-input text-muted-foreground hover:text-copper hover:border-copper"
          aria-label="Save to wishlist"
        >
          <Heart className="h-4 w-4" />
        </button>
        <button
          onClick={onCompare}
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
            {formatDeliveryDate(deliveryMin)} – {formatDeliveryDate(deliveryMax)}
          </span>
        </span>
      </div>

      <ul className="grid grid-cols-3 gap-3 text-xs text-center">
        <li className="surface-card p-3">
          <ShieldCheck className="h-5 w-5 mx-auto mb-1 text-copper" />
          {warrantyMonths ? `${Math.round(warrantyMonths / 12)}-year warranty` : "Warranty"}
        </li>
        <li className="surface-card p-3">
          <Truck className="h-5 w-5 mx-auto mb-1 text-copper" />
          Nationwide delivery
        </li>
        <li className="surface-card p-3">
          <Zap className="h-5 w-5 mx-auto mb-1 text-copper" />
          {energyRating ?? "Efficient"}
        </li>
      </ul>
    </>
  );
}
