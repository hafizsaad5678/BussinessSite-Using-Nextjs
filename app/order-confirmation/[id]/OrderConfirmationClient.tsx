"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2, Package, Truck, Smartphone, Building2, X, MessageCircle,
} from "lucide-react";
import { formatPKR } from "@/lib/format";

const BRAND = {
  company_name: "Asif Brothers",
  phone: "+92-300-0000000",
};

type Order = {
  id: string;
  orderNumber: string;
  email: string;
  status: string;
  notes: string | null;
  subtotalPkr: string | number;
  discountPkr: string | number;
  shippingPkr: string | number;
  totalPkr: string | number;
  shippingAddress: any;
};

type OrderItem = {
  id: string;
  productName: string;
  productSku: string | null;
  quantity: number;
  subtotalPkr: string | number;
};

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

export function OrderConfirmationClient({ order, items }: { order: Order; items: OrderItem[] }) {
  const [showPopup, setShowPopup] = useState(
    order.notes != null &&
      (order.notes.includes("[Payment: BANK]") ||
        order.notes.includes("[Payment: EASYPAISA]") ||
        order.notes.includes("[Payment: JAZZCASH]")),
  );

  const a = order.shippingAddress as any;

  const paymentLabel = order.notes?.includes("[Payment: COD]")
    ? "Cash on Delivery"
    : order.notes?.includes("[Payment: BANK]")
    ? "Bank Transfer"
    : order.notes?.includes("[Payment: EASYPAISA]")
    ? "Easypaisa"
    : order.notes?.includes("[Payment: JAZZCASH]")
    ? "JazzCash"
    : "Manual Payment";

  return (
    <section className="container-page py-12 max-w-3xl">
      <div className="text-center mb-10">
        <div className="inline-grid h-16 w-16 place-items-center rounded-full bg-copper/15 text-copper mb-4">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-display text-4xl mb-2">Thank you for your order</h1>
        <p className="text-muted-foreground">
          Order <span className="font-mono text-foreground">{order.orderNumber}</span> · We&apos;ve
          sent confirmation to {order.email}.
        </p>
      </div>

      <div className="surface-card p-6 mb-6">
        <div className="grid sm:grid-cols-3 gap-6 text-sm">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Status</div>
            <div className="font-medium capitalize">{order.status}</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Payment</div>
            <div className="font-medium">{paymentLabel}</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Total</div>
            <div className="font-semibold">{formatPKR(order.totalPkr)}</div>
          </div>
        </div>
      </div>

      <div className="surface-card p-6 mb-6">
        <h2 className="text-display text-xl mb-4">Items</h2>
        <ul className="divide-y divide-border">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between py-3 text-sm">
              <div>
                <div className="font-medium">{i.productName}</div>
                <div className="text-xs text-muted-foreground">
                  {i.productSku} · Qty {i.quantity}
                </div>
              </div>
              <div>{formatPKR(i.subtotalPkr)}</div>
            </li>
          ))}
        </ul>
        <dl className="border-t border-border mt-4 pt-4 space-y-2 text-sm">
          <Row k="Subtotal" v={formatPKR(order.subtotalPkr)} />
          {Number(order.discountPkr) > 0 && (
            <Row k="Discount" v={`-${formatPKR(order.discountPkr)}`} />
          )}
          <Row
            k="Shipping"
            v={Number(order.shippingPkr) === 0 ? "Free" : formatPKR(order.shippingPkr)}
          />
          <div className="flex justify-between pt-3 border-t border-border text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatPKR(order.totalPkr)}</dd>
          </div>
        </dl>
      </div>

      <div className="surface-card p-6 mb-8">
        <h2 className="text-display text-xl mb-4">Delivering to</h2>
        <div className="text-sm">
          <div className="font-medium">
            {a?.full_name} <span className="text-muted-foreground font-normal">· {a?.phone}</span>
          </div>
          <div className="text-muted-foreground">
            {a?.line1}
            {a?.line2 ? `, ${a.line2}` : ""}, {a?.city}, {a?.province} {a?.postal_code ?? ""},{" "}
            {a?.country}
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <div className="surface-card p-5 flex items-start gap-3">
          <Package className="h-5 w-5 text-copper mt-0.5" />
          <div className="text-sm">
            <div className="font-medium">We&apos;re preparing your order</div>
            <div className="text-muted-foreground">You&apos;ll get an update once it ships.</div>
          </div>
        </div>
        {order.notes?.includes("[Payment: COD]") ? (
          <div className="surface-card p-5 flex items-start gap-3">
            <Truck className="h-5 w-5 text-copper mt-0.5" />
            <div className="text-sm">
              <div className="font-medium">Pay on delivery</div>
              <div className="text-muted-foreground">
                Please have {formatPKR(order.totalPkr)} ready in cash.
              </div>
            </div>
          </div>
        ) : order.notes?.includes("[Payment: BANK]") ? (
          <div className="surface-card p-5 flex items-start gap-3">
            <Building2 className="h-5 w-5 text-copper mt-0.5" />
            <div className="text-sm">
              <div className="font-medium">Action Required: Bank Transfer</div>
              <div className="text-muted-foreground">
                Please transfer {formatPKR(order.totalPkr)} to our HBL account and WhatsApp the
                receipt.
              </div>
            </div>
          </div>
        ) : (
          <div className="surface-card p-5 flex items-start gap-3">
            <Smartphone className="h-5 w-5 text-copper mt-0.5" />
            <div className="text-sm">
              <div className="font-medium">Action Required: Mobile Wallet</div>
              <div className="text-muted-foreground">
                Please send {formatPKR(order.totalPkr)} via Easypaisa/JazzCash and WhatsApp the
                receipt.
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-3 justify-center">
        <Link
          href="/account/orders"
          className="rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-5 py-3 text-sm font-medium"
        >
          View my orders
        </Link>
        <Link
          href={`/invoice/${order.id}`}
          className="rounded-md border border-input px-5 py-3 text-sm hover:bg-secondary transition-colors"
        >
          Download invoice
        </Link>
        <Link href="/shop" className="rounded-md border border-input px-5 py-3 text-sm hover:bg-secondary transition-colors">
          Continue shopping
        </Link>
      </div>

      {/* WHATSAPP POPUP MODAL */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md surface-card p-8 rounded-xl shadow-2xl border-copper/50 border-2 animate-in fade-in zoom-in duration-300">
            <button
              onClick={() => setShowPopup(false)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20 text-green-500 mb-6">
              <MessageCircle className="h-8 w-8" />
            </div>
            <h2 className="text-display text-2xl text-center mb-3">One last step!</h2>
            <p className="text-center text-muted-foreground mb-6">
              To complete your order, please transfer the funds and send the screenshot to our
              WhatsApp team.
            </p>
            <div className="bg-secondary rounded-md p-4 text-sm text-center mb-6">
              WhatsApp: <span className="font-semibold text-foreground">{BRAND.phone}</span>
              <br />
              Order #: <span className="font-mono text-foreground">{order.orderNumber}</span>
            </div>
            <button
              onClick={() => setShowPopup(false)}
              className="w-full rounded-md bg-copper px-5 py-3 text-sm font-semibold text-copper-foreground transition"
            >
              I understand
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
