"use client";

import { useState, useTransition, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Trash2, ShoppingBag, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { formatPKR } from "@/lib/format";
import { calcShipping } from "@/lib/shipping";
import { updateCartQuantity, removeFromCart, validateCoupon } from "@/lib/data/cart-actions";
import { OrderSummaryPanel } from "@/components/site/OrderSummaryPanel";
import { CouponInput } from "@/components/site/CouponInput";

import { catImg } from "@/lib/cat-images";
import { notifyCartChange } from "@/hooks/use-cart-count";

type CartItem = {
  id: string;
  quantity: number;
  productId: string;
  product: {
    id: string;
    slug: string;
    name: string;
    brand: string | null;
    pricePkr: number | string;
    discountPricePkr: number | string | null;
    coverImageUrl: string | null;
    stock: number;
    category?: { slug: string } | null;
  } | null;
};

type Props = {
  initialItems: CartItem[] | null; // null = not signed in
  signedIn: boolean;
};

export function CartClient({ initialItems, signedIn }: Props) {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>(initialItems ?? []);
  const [pending, startTransition] = useTransition();
  const [discount, setDiscount] = useState(0);
  const [couponCode, setCouponCode] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const subtotal = items.reduce((s, i) => {
    const price = Number(i.product?.discountPricePkr ?? i.product?.pricePkr ?? 0);
    return s + price * i.quantity;
  }, 0);

  const shipping = calcShipping(subtotal, items.map((i) => ({
    quantity: i.quantity,
    product: { shippingZones: null }, // city unknown at cart stage
  })));
  const total = Math.max(0, subtotal - discount + shipping);

  function notifyLocalChange(newItems: CartItem[]) {
    const totalCount = newItems.reduce((acc, curr) => acc + curr.quantity, 0);
    notifyCartChange(totalCount);
  }

  function handleQty(item: CartItem, newQty: number) {
    if (newQty < 0) return;
    setUpdatingId(item.productId);

    startTransition(async () => {
      const result = await updateCartQuantity(item.productId, newQty);
      if (result?.error) {
        toast.error(result.error);
      } else {
        if (newQty === 0) {
          const next = items.filter((i) => i.productId !== item.productId);
          setItems(next);
          notifyLocalChange(next);
        } else {
          const next = items.map((i) =>
            i.productId === item.productId ? { ...i, quantity: newQty } : i,
          );
          setItems(next);
          notifyLocalChange(next);
        }
      }
      setUpdatingId(null);
    });
  }

  function handleRemove(item: CartItem) {
    setUpdatingId(item.productId);
    startTransition(async () => {
      const result = await removeFromCart(item.productId);
      if (result?.error) {
        toast.error(result.error);
      } else {
        const next = items.filter((i) => i.productId !== item.productId);
        setItems(next);
        notifyLocalChange(next);
      }
      setUpdatingId(null);
    });
  }

  if (!signedIn) {
    return (
      <div className="container-page py-32 text-center max-w-md mx-auto">
        <ShoppingBag className="h-12 w-12 mx-auto text-copper mb-4" />
        <h1 className="text-display text-3xl mb-3">Sign in to view your cart</h1>
        <Link
          href="/auth?redirect=/cart"
          className="inline-flex items-center gap-2 rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-5 py-3 text-sm font-medium"
        >
          Sign in <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <section className="container-page py-12 md:py-16">
      <h1 className="text-display text-4xl mb-8">Your cart</h1>

      {items.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <ShoppingBag className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-5">Your cart is empty.</p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-5 py-3 text-sm font-medium"
          >
            Browse shop <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-[1fr_360px] gap-8">
          {/* Line items */}
          <div className="space-y-4">
            {items.map((item) => {
              const price = Number(item.product?.discountPricePkr ?? item.product?.pricePkr ?? 0);
              const img = item.product?.coverImageUrl || catImg[item.product?.category?.slug ?? ""];
              const isUpdating = updatingId === item.productId;
              return (
                <div key={item.id} className="surface-card p-4 flex gap-4">
                  <Link
                    href={`/product/${item.product?.slug}`}
                    className="h-24 w-24 rounded-md overflow-hidden bg-steel/40 shrink-0"
                  >
                    {img && (
                      <Image
                        src={img}
                        alt={item.product?.name ?? ""}
                        width={96}
                        height={96}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      {item.product?.brand}
                    </div>
                    <Link
                      href={`/product/${item.product?.slug}`}
                      className="text-display text-lg hover:text-copper"
                    >
                      {item.product?.name}
                    </Link>
                    <div
                      className={`text-[11px] font-medium mt-0.5 ${
                        (item.product?.stock ?? 0) > 0 && (item.product?.stock ?? 0) < 5
                          ? "text-destructive"
                          : "text-success"
                      }`}
                    >
                      {(item.product?.stock ?? 0) > 0
                        ? `${item.product?.stock} in stock`
                        : "Out of stock"}
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="inline-flex items-center rounded-md border border-input">
                        <button
                          onClick={() => handleQty(item, item.quantity - 1)}
                          disabled={isUpdating}
                          className="px-4 py-2 text-base font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors disabled:opacity-50"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="px-4 py-2 text-sm font-medium min-w-[2.5rem] text-center">
                          {isUpdating ? <Loader2 className="h-3 w-3 animate-spin mx-auto" /> : item.quantity}
                        </span>
                        <button
                          onClick={() => handleQty(item, item.quantity + 1)}
                          disabled={isUpdating || item.quantity >= (item.product?.stock ?? 0)}
                          className="px-4 py-2 text-base font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors disabled:opacity-50"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => handleRemove(item)}
                        disabled={isUpdating}
                        className="text-sm text-destructive/80 hover:text-destructive inline-flex items-center gap-1.5 font-medium transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" /> Remove
                      </button>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-semibold">{formatPKR(price * item.quantity)}</div>
                    <div className="text-xs text-muted-foreground">{formatPKR(price)} each</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order summary */}
          <aside className="surface-card p-6 h-fit space-y-4 lg:sticky lg:top-20">
            <h2 className="text-display text-xl">Order summary</h2>
            <CouponInput
              subtotal={subtotal}
              onApplied={(amt, code) => {
                setDiscount(amt);
                setCouponCode(code);
              }}
            />
            <OrderSummaryPanel
              subtotal={subtotal}
              discount={discount}
              shipping={shipping}
              total={total}
            />
            <Link
              href={`/checkout${couponCode ? `?coupon=${encodeURIComponent(couponCode)}` : ""}`}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-copper px-5 py-3 text-sm font-semibold text-copper-foreground hover:bg-copper/90 transition-colors"
            >
              Checkout <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="text-[11px] text-muted-foreground text-center">
              Cash on Delivery available nationwide
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}
