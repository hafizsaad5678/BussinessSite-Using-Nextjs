"use client";

/**
 * AddressForm — new shipping address form used inside checkout.
 * Adapted from geyser/src/components/checkout/AddressForm.tsx
 */

import { FormField } from "@/components/ui/form-field";

export type AddressFields = {
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  province: string;
  postal_code: string;
  country: string;
};

type Props = {
  value: AddressFields;
  onChange: (updated: AddressFields) => void;
};

function phoneError(phone: string): string | null {
  if (!phone) return null;
  if (phone.length < 9) return "Phone must be 9–11 digits";
  return null;
}

function postalError(postal: string): string | null {
  if (!postal) return null;
  if (postal.length < 4) return "Postal code must be 4–6 digits";
  return null;
}

export function AddressForm({ value, onChange }: Props) {
  function set(key: keyof AddressFields, val: string) {
    onChange({ ...value, [key]: val });
  }

  function handlePhone(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 11);
    set("phone", digits);
  }

  function handlePostal(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 6);
    set("postal_code", digits);
  }

  const phoneErr = phoneError(value.phone);
  const postalErr = postalError(value.postal_code);

  return (
    <div className="grid sm:grid-cols-2 gap-3">
      <FormField
        placeholder="Full name *"
        value={value.full_name}
        onChange={(e) => set("full_name", e.target.value)}
      />

      <FormField
        placeholder="Phone * (9–11 digits)"
        value={value.phone}
        onChange={(e) => handlePhone(e.target.value)}
        inputMode="numeric"
        error={phoneErr ?? undefined}
      />

      <FormField
        placeholder="Address line 1 *"
        value={value.line1}
        onChange={(e) => set("line1", e.target.value)}
        className="sm:col-span-2"
      />
      <FormField
        placeholder="Address line 2 (optional)"
        value={value.line2}
        onChange={(e) => set("line2", e.target.value)}
        className="sm:col-span-2"
      />
      <FormField
        placeholder="City *"
        value={value.city}
        onChange={(e) => set("city", e.target.value)}
      />
      <FormField
        placeholder="Province *"
        value={value.province}
        onChange={(e) => set("province", e.target.value)}
      />

      <FormField
        placeholder="Postal code (4–6 digits)"
        value={value.postal_code}
        onChange={(e) => handlePostal(e.target.value)}
        inputMode="numeric"
        error={postalErr ?? undefined}
      />

      <FormField
        placeholder="Country"
        value={value.country}
        onChange={(e) => set("country", e.target.value)}
      />
    </div>
  );
}
