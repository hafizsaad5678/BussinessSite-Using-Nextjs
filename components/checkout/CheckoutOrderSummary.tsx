"use client";

import { ShieldCheck } from "lucide-react";
import { formatPKR } from "@/lib/format";
import { OrderSummaryPanel } from "@/components/site/OrderSummaryPanel";
import { CouponInput } from "@/components/site/CouponInput";

type CartRow = {
  id: string;
  quantity: number;
  product: {
    name: string;
    pricePkr: number | string;
    discountPricePkr: number | string | null;
  } | null;
};

type Props = {
  cartRows: CartRow[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  shippingLabel?: string;
  initialCoupon: string;
  onCouponApplied: (discount: number, code: string) => void;
  onPlaceOrder: () => void;
  placing: boolean;
};

/** Sticky order-summary sidebar shown on the checkout page. */
export function CheckoutOrderSummary({
  cartRows,
  subtotal,
  discount,
  shipping,
  total,
  shippingLabel,
  initialCoupon,
  onCouponApplied,
  onPlaceOrder,
  placing,
}: Props) {
  return (
    <aside className="surface-card p-6 h-fit space-y-4 lg:sticky lg:top-20">
      <h2 className="text-display text-xl">Your order</h2>

      <ul className="space-y-3 text-sm">
        {cartRows.map((r) => (
          <li key={r.id} className="flex justify-between gap-3">
            <div className="min-w-0">
              <div className="truncate font-medium">{r.product?.name}</div>
              <div className="text-xs text-muted-foreground">Qty {r.quantity}</div>
            </div>
            <div className="whitespace-nowrap">
              {formatPKR(Number(r.product?.discountPricePkr ?? r.product?.pricePkr ?? 0) * r.quantity)}
            </div>
          </li>
        ))}
      </ul>

      <div className="border-t border-border pt-4">
        <CouponInput subtotal={subtotal} initialCode={initialCoupon} onApplied={onCouponApplied} />
      </div>

      <OrderSummaryPanel
        subtotal={subtotal}
        discount={discount}
        shipping={shipping}
        total={total}
        shippingLabel={shippingLabel}
      />

      <button
        onClick={onPlaceOrder}
        disabled={placing}
        className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-copper px-5 py-3 text-sm font-semibold text-copper-foreground disabled:opacity-50 hover:bg-copper/90 transition-colors"
      >
        {placing ? "Placing order…" : `Place order · ${formatPKR(total)}`}
      </button>
      <p className="text-[11px] text-muted-foreground text-center inline-flex items-center justify-center gap-1.5 w-full">
        <ShieldCheck className="h-3.5 w-3.5" /> Secure checkout · COD available nationwide
      </p>
    </aside>
  );
}
