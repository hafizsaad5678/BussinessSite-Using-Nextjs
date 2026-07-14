"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck, MapPin } from "lucide-react";
import { toast } from "sonner";
import { formatPKR } from "@/lib/format";
import { calcShipping, resolveZone, shippingZoneLabel } from "@/lib/shipping";
import { placeOrder, type AddressFields, type PaymentMethod } from "@/lib/data/checkout";
import { validateCoupon } from "@/lib/data/cart-actions";
import { OrderSummaryPanel } from "@/components/site/OrderSummaryPanel";
import { CouponInput } from "@/components/site/CouponInput";
import { AddressForm } from "@/components/checkout/AddressForm";
import { PaymentMethodSelector, BankTransferInfo, MobileWalletInfo } from "@/components/checkout/PaymentMethodSelector";
import { notifyCartChange } from "@/hooks/use-cart-count";

const inputCls = "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

const EMPTY_ADDRESS: AddressFields = {
  full_name: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  province: "",
  postal_code: "",
  country: "Pakistan",
};

type CartRow = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    sku: string | null;
    pricePkr: number | string;
    discountPricePkr: number | string | null;
    stock: number;
    shippingZones: any;
  } | null;
};

type SavedAddress = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  province: string;
  postalCode: string | null;
  country: string;
  isDefault: boolean;
};

type Props = {
  cartRows: CartRow[];
  savedAddresses: SavedAddress[];
  initialEmail: string;
  initialCoupon: string;
  siteSettings?: any;
};

export function CheckoutClient({ cartRows, savedAddresses, initialEmail, initialCoupon, siteSettings }: Props) {
  const router = useRouter();
  const [placing, startTransition] = useTransition();
  const [email, setEmail] = useState(initialEmail);
  const [discount, setDiscount] = useState(0);
  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [newAddr, setNewAddr] = useState<AddressFields>(EMPTY_ADDRESS);
  const [useNew, setUseNew] = useState(savedAddresses.length === 0);
  const [selectedAddrId, setSelectedAddrId] = useState(savedAddresses[0]?.id ?? "");
  const [committedAddr, setCommittedAddr] = useState<AddressFields | null>(null);
  const [shippingCalculated, setShippingCalculated] = useState(false);

  // Apply initial coupon if passed via query param
  useEffect(() => {
    if (!initialCoupon) return;
    const subtotalVal = cartRows.reduce((s, r) => {
      return s + Number(r.product?.discountPricePkr ?? r.product?.pricePkr ?? 0) * r.quantity;
    }, 0);
    validateCoupon(initialCoupon, subtotalVal).then((res) => {
      if (res.ok) {
        setDiscount(res.discount);
        toast.success(res.message);
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subtotal = cartRows.reduce((s, r) => {
    return s + Number(r.product?.discountPricePkr ?? r.product?.pricePkr ?? 0) * r.quantity;
  }, 0);

  const resolvedAddr = (() => {
    if (useNew) return committedAddr ?? EMPTY_ADDRESS;
    const a = savedAddresses.find((x) => x.id === selectedAddrId);
    return a
      ? { full_name: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2 ?? "", city: a.city, province: a.province, postal_code: a.postalCode ?? "", country: a.country }
      : EMPTY_ADDRESS;
  })();

  const zone = resolveZone(resolvedAddr.city, resolvedAddr.province, resolvedAddr.country);
  const shipping = calcShipping(
    subtotal,
    cartRows.map((r) => ({ quantity: r.quantity, product: { shippingZones: r.product?.shippingZones } })),
    resolvedAddr.city,
    resolvedAddr.province,
    resolvedAddr.country,
  );
  const total = Math.max(0, subtotal - discount + shipping);

  function handleCalculateShipping() {
    if (!newAddr.city || !newAddr.province) {
      return toast.error("Please enter city and province to calculate shipping");
    }
    setCommittedAddr({ ...newAddr });
    setShippingCalculated(true);
  }

  async function handlePlaceOrder() {
    startTransition(async () => {
      const result = await placeOrder({
        addressId: !useNew ? selectedAddrId : undefined,
        newAddress: useNew ? newAddr : undefined,
        paymentMethod,
        couponCode,
        notes,
        email,
      });

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Order placed!");
      notifyCartChange(0);
      router.push(`/order-confirmation/${result.orderId}`);
    });
  }

  return (
    <section className="container-page py-10 md:py-14">
      <Link
        href="/cart"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to cart
      </Link>
      <h1 className="text-display text-4xl mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-[1fr_400px] gap-8">
        {/* Left: forms */}
        <div className="space-y-6">
          {/* Contact */}
          <div className="surface-card p-6 space-y-4">
            <h2 className="text-display text-xl">Contact</h2>
            <label className="block">
              <div className="text-xs font-medium text-muted-foreground mb-1.5">Email</div>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
              />
            </label>
          </div>

          {/* Shipping address */}
          <div className="surface-card p-6 space-y-4">
            <h2 className="text-display text-xl">Shipping address</h2>
            {savedAddresses.length > 0 && (
              <div className="space-y-2">
                {savedAddresses.map((a) => (
                  <label
                    key={a.id}
                    className={[
                      "flex items-start gap-3 p-3 rounded-md border cursor-pointer",
                      !useNew && selectedAddrId === a.id
                        ? "border-copper bg-copper/5"
                        : "border-border",
                    ].join(" ")}
                  >
                    <input
                      type="radio"
                      checked={!useNew && selectedAddrId === a.id}
                      onChange={() => {
                        setUseNew(false);
                        setSelectedAddrId(a.id);
                      }}
                      className="mt-1"
                    />
                    <div className="text-sm">
                      <div className="font-medium">
                        {a.fullName}{" "}
                        <span className="text-muted-foreground font-normal">· {a.phone}</span>
                      </div>
                      <div className="text-muted-foreground">
                        {a.line1}
                        {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.province}{" "}
                        {a.postalCode ?? ""}, {a.country}
                      </div>
                    </div>
                  </label>
                ))}
                <label
                  className={[
                    "flex items-center gap-3 p-3 rounded-md border cursor-pointer",
                    useNew ? "border-copper bg-copper/5" : "border-border",
                  ].join(" ")}
                >
                  <input type="radio" checked={useNew} onChange={() => setUseNew(true)} />
                  <span className="text-sm">Use a different address</span>
                </label>
              </div>
            )}
            {useNew && (
              <AddressForm
                value={newAddr}
                onChange={(v) => {
                  setNewAddr(v);
                  if (shippingCalculated) setShippingCalculated(false);
                }}
              />
            )}
            {useNew && (
              <button
                type="button"
                onClick={handleCalculateShipping}
                className="inline-flex items-center gap-2 rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-4 py-2 text-sm font-medium"
              >
                <MapPin className="h-4 w-4" />
                {shippingCalculated ? "Recalculate shipping" : "Calculate shipping"}
              </button>
            )}
            {useNew && shippingCalculated && (
              <p className="text-xs text-success">
                ✓ Shipping calculated for {committedAddr?.city}, {committedAddr?.province} —{" "}
                {shipping === 0 ? "Free" : formatPKR(shipping)}
              </p>
            )}
          </div>

          {/* Payment method */}
          <div className="surface-card p-6 space-y-4">
            <h2 className="text-display text-xl">Payment method</h2>
            <PaymentMethodSelector selected={paymentMethod} onChange={(m) => setPaymentMethod(m)} siteSettings={siteSettings} />
            {paymentMethod === "bank" && <BankTransferInfo siteSettings={siteSettings} />}
            {(paymentMethod === "easypaisa" || paymentMethod === "jazzcash") && (
              <MobileWalletInfo method={paymentMethod} total={total} siteSettings={siteSettings} />
            )}
          </div>

          {/* Order notes */}
          <div className="surface-card p-6">
            <label className="block">
              <div className="text-xs font-medium text-muted-foreground mb-1.5">
                Order notes (optional)
              </div>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Delivery instructions, installation notes…"
                className={inputCls}
              />
            </label>
          </div>
        </div>

        {/* Right: order summary */}
        <aside className="surface-card p-6 h-fit space-y-4 lg:sticky lg:top-20">
          <h2 className="text-display text-xl">Your order</h2>

          {/* Items list */}
          <ul className="space-y-3 text-sm">
            {cartRows.map((r) => (
              <li key={r.id} className="flex justify-between gap-3">
                <div className="min-w-0">
                  <div className="truncate font-medium">{r.product?.name}</div>
                  <div className="text-xs text-muted-foreground">Qty {r.quantity}</div>
                </div>
                <div className="whitespace-nowrap">
                  {formatPKR(
                    Number(r.product?.discountPricePkr ?? r.product?.pricePkr ?? 0) * r.quantity,
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="border-t border-border pt-4">
            <CouponInput
              subtotal={subtotal}
              initialCode={initialCoupon}
              onApplied={(amt, code) => {
                setDiscount(amt);
                setCouponCode(code);
              }}
            />
          </div>

          <OrderSummaryPanel
            subtotal={subtotal}
            discount={discount}
            shipping={shipping}
            total={total}
            shippingLabel={
              (!useNew || shippingCalculated) && shipping === 0
                ? `Free · ${shippingZoneLabel(zone)}`
                : useNew && !shippingCalculated
                ? "Enter address to calculate"
                : undefined
            }
          />

          <button
            onClick={handlePlaceOrder}
            disabled={placing}
            className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-copper px-5 py-3 text-sm font-semibold text-copper-foreground disabled:opacity-50 hover:bg-copper/90 transition-colors"
          >
            {placing ? "Placing order…" : `Place order · ${formatPKR(total)}`}
          </button>
          <p className="text-[11px] text-muted-foreground text-center inline-flex items-center justify-center gap-1.5 w-full">
            <ShieldCheck className="h-3.5 w-3.5" /> Secure checkout · COD available nationwide
          </p>
        </aside>
      </div>
    </section>
  );
}
