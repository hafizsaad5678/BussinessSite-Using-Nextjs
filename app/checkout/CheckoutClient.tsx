"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { calcShipping, resolveZone, shippingZoneLabel } from "@/lib/shipping";
import { placeOrder, type AddressFields, type PaymentMethod } from "@/lib/data/checkout";
import { validateCoupon } from "@/lib/data/cart-actions";
import { FormField, FormTextarea } from "@/components/ui/form-field";
import { PaymentMethodSelector, BankTransferInfo, MobileWalletInfo } from "@/components/checkout/PaymentMethodSelector";
import { ShippingAddressSection, type SavedAddress } from "@/components/checkout/ShippingAddressSection";
import { CheckoutOrderSummary } from "@/components/checkout/CheckoutOrderSummary";
import { notifyCartChange } from "@/hooks/use-cart-count";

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

  const shippingLabel =
    (!useNew || shippingCalculated) && shipping === 0
      ? `Free · ${shippingZoneLabel(zone)}`
      : useNew && !shippingCalculated
      ? "Enter address to calculate"
      : undefined;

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
          <div className="surface-card p-6 space-y-4">
            <h2 className="text-display text-xl">Contact</h2>
            <FormField label="Email" htmlFor="checkout-email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <ShippingAddressSection
            savedAddresses={savedAddresses}
            useNew={useNew}
            onUseNewChange={setUseNew}
            selectedAddrId={selectedAddrId}
            onSelectedAddrIdChange={setSelectedAddrId}
            newAddr={newAddr}
            onNewAddrChange={(v) => {
              setNewAddr(v);
              if (shippingCalculated) setShippingCalculated(false);
            }}
            shippingCalculated={shippingCalculated}
            onCalculateShipping={handleCalculateShipping}
            committedAddr={committedAddr}
            shipping={shipping}
          />

          <div className="surface-card p-6 space-y-4">
            <h2 className="text-display text-xl">Payment method</h2>
            <PaymentMethodSelector selected={paymentMethod} onChange={(m) => setPaymentMethod(m)} siteSettings={siteSettings} />
            {paymentMethod === "bank" && <BankTransferInfo siteSettings={siteSettings} />}
            {(paymentMethod === "easypaisa" || paymentMethod === "jazzcash") && (
              <MobileWalletInfo method={paymentMethod} total={total} siteSettings={siteSettings} />
            )}
          </div>

          <div className="surface-card p-6">
            <FormTextarea
              label="Order notes (optional)"
              htmlFor="checkout-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Delivery instructions, installation notes…"
            />
          </div>
        </div>

        <CheckoutOrderSummary
          cartRows={cartRows}
          subtotal={subtotal}
          discount={discount}
          shipping={shipping}
          total={total}
          shippingLabel={shippingLabel}
          initialCoupon={initialCoupon}
          onCouponApplied={(amt, code) => {
            setDiscount(amt);
            setCouponCode(code);
          }}
          onPlaceOrder={handlePlaceOrder}
          placing={placing}
        />
      </div>
    </section>
  );
}
