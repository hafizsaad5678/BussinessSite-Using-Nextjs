"use client";

import { useTransition } from "react";
import Link from "next/link";
import { HeartOff, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { formatPKR } from "@/lib/format";
import { removeFromWishlistAction } from "@/lib/data/wishlist-actions";

type WishlistItem = {
  id: string;
  product: {
    id: string;
    name: string;
    slug: string;
    pricePkr: string | number;
    discountPricePkr: string | number | null;
    stock: number;
    category: { slug: string } | null;
  };
};

export function WishlistClient({ initialItems }: { initialItems: WishlistItem[] }) {
  const [isPending, startTransition] = useTransition();

  function handleRemove(id: string) {
    startTransition(async () => {
      const res = await removeFromWishlistAction(id);
      if (res.error) toast.error(res.error);
      else toast.success("Removed from wishlist");
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-display text-2xl mb-1">Your Wishlist</h2>
        <p className="text-sm text-muted-foreground">
          Products you've saved for later.
        </p>
      </div>

      {initialItems.length === 0 ? (
        <div className="surface-card p-12 text-center flex flex-col items-center">
          <p className="text-muted-foreground mb-4">Your wishlist is empty.</p>
          <Link
            href="/shop"
            className="rounded-md bg-copper text-copper-foreground hover:bg-copper/90 transition-colors px-6 py-2.5 text-sm font-medium"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {initialItems.map((item) => (
            <div key={item.id} className="surface-card p-4 flex gap-4 relative">
              <div className="flex-1">
                <Link
                  href={`/product/${item.product.slug}`}
                  className="font-medium hover:text-copper transition-colors line-clamp-1 block mb-1"
                >
                  {item.product.name}
                </Link>
                <div className="text-sm font-medium">
                  {item.product.discountPricePkr ? (
                    <>
                      <span className="text-copper">{formatPKR(item.product.discountPricePkr)}</span>
                      <span className="text-muted-foreground line-through ml-2 text-xs">
                        {formatPKR(item.product.pricePkr)}
                      </span>
                    </>
                  ) : (
                    <span>{formatPKR(item.product.pricePkr)}</span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {item.product.stock > 0 ? (
                    <span className="text-green-600 font-medium">In Stock</span>
                  ) : (
                    <span className="text-destructive font-medium">Out of Stock</span>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2 justify-start items-end">
                <button
                  disabled={isPending}
                  onClick={() => handleRemove(item.id)}
                  className="text-xs font-medium text-destructive hover:text-destructive/80 transition-colors flex items-center gap-1.5 disabled:opacity-50"
                  title="Remove"
                >
                  <HeartOff className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
