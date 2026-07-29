"use client";

import { MapPin } from "lucide-react";
import { formatPKR } from "@/lib/format";
import { AddressForm, type AddressFields } from "@/components/checkout/AddressForm";

export type SavedAddress = {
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
  savedAddresses: SavedAddress[];
  useNew: boolean;
  onUseNewChange: (useNew: boolean) => void;
  selectedAddrId: string;
  onSelectedAddrIdChange: (id: string) => void;
  newAddr: AddressFields;
  onNewAddrChange: (addr: AddressFields) => void;
  shippingCalculated: boolean;
  onCalculateShipping: () => void;
  committedAddr: AddressFields | null;
  shipping: number;
};

/** Saved-address picker + new-address form + shipping calculation, used on the checkout page. */
export function ShippingAddressSection({
  savedAddresses,
  useNew,
  onUseNewChange,
  selectedAddrId,
  onSelectedAddrIdChange,
  newAddr,
  onNewAddrChange,
  shippingCalculated,
  onCalculateShipping,
  committedAddr,
  shipping,
}: Props) {
  return (
    <div className="surface-card p-6 space-y-4">
      <h2 className="text-display text-xl">Shipping address</h2>
      {savedAddresses.length > 0 && (
        <div className="space-y-2">
          {savedAddresses.map((a) => (
            <label
              key={a.id}
              className={[
                "flex items-start gap-3 p-3 rounded-md border cursor-pointer",
                !useNew && selectedAddrId === a.id ? "border-copper bg-copper/5" : "border-border",
              ].join(" ")}
            >
              <input
                type="radio"
                checked={!useNew && selectedAddrId === a.id}
                onChange={() => {
                  onUseNewChange(false);
                  onSelectedAddrIdChange(a.id);
                }}
                className="mt-1"
              />
              <div className="text-sm">
                <div className="font-medium">
                  {a.fullName} <span className="text-muted-foreground font-normal">· {a.phone}</span>
                </div>
                <div className="text-muted-foreground">
                  {a.line1}
                  {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.province} {a.postalCode ?? ""}, {a.country}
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
            <input type="radio" checked={useNew} onChange={() => onUseNewChange(true)} />
            <span className="text-sm">Use a different address</span>
          </label>
        </div>
      )}
      {useNew && (
        <AddressForm value={newAddr} onChange={onNewAddrChange} />
      )}
      {useNew && (
        <button
          type="button"
          onClick={onCalculateShipping}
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
  );
}
