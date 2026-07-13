"use client";

import React, { useState, useTransition } from "react";
import { MapPin, Plus, Edit2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { addAddressAction, deleteAddressAction } from "@/lib/data/address-actions";
import { AddressForm } from "@/components/checkout/AddressForm";

type Address = {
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

export function AddressListClient({ initialAddresses }: { initialAddresses: Address[] }) {
  const [showAdd, setShowAdd] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [newAddress, setNewAddress] = useState({
    full_name: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    province: "",
    postal_code: "",
    country: "",
  });

  function handleSaveNew(e?: React.FormEvent) {
    if (e) e.preventDefault();
    startTransition(async () => {
      const data = {
        fullName: newAddress.full_name,
        phone: newAddress.phone,
        line1: newAddress.line1,
        line2: newAddress.line2,
        city: newAddress.city,
        province: newAddress.province,
        postalCode: newAddress.postal_code,
        country: newAddress.country,
        isDefault: false,
      };
      const res = await addAddressAction(data);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Address added");
        setShowAdd(false);
        setNewAddress({
          full_name: "",
          phone: "",
          line1: "",
          line2: "",
          city: "",
          province: "",
          postal_code: "",
          country: "",
        });
      }
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this address?")) return;
    startTransition(async () => {
      const res = await deleteAddressAction(id);
      if (res.error) toast.error(res.error);
      else toast.success("Address deleted");
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h2 className="text-display text-2xl mb-1">Address Book</h2>
          <p className="text-sm text-muted-foreground">
            Manage your delivery addresses for faster checkout.
          </p>
        </div>
        {!showAdd && (
          <button
            onClick={() => setShowAdd(true)}
            className="rounded-md bg-foreground text-background hover:bg-foreground/90 transition-colors px-4 py-2 text-sm font-medium flex items-center gap-2"
          >
            <Plus className="h-4 w-4" /> Add new
          </button>
        )}
      </div>

      {showAdd && (
        <div className="surface-card p-6 border-copper border">
          <h3 className="font-semibold mb-4">Add new address</h3>
          <form onSubmit={handleSaveNew}>
            <AddressForm 
              value={newAddress}
              onChange={setNewAddress}
            />
            <div className="mt-6 flex items-center gap-3">
              <button
                type="submit"
                disabled={isPending}
                className="rounded-md bg-foreground text-background hover:bg-foreground/90 transition-colors px-4 py-2 text-sm font-medium disabled:opacity-50"
              >
                {isPending ? "Saving..." : "Save Address"}
              </button>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                disabled={isPending}
                className="rounded-md border border-input bg-background hover:bg-muted transition-colors px-4 py-2 text-sm font-medium disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {initialAddresses.length === 0 && !showAdd ? (
        <div className="surface-card p-12 text-center flex flex-col items-center border-dashed">
          <MapPin className="h-10 w-10 text-muted-foreground/50 mb-3" />
          <p className="text-muted-foreground">You haven't saved any addresses yet.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {initialAddresses.map((addr) => (
            <div key={addr.id} className="surface-card p-5 relative group">
              {addr.isDefault && (
                <span className="absolute top-4 right-4 text-[10px] font-bold uppercase tracking-wider text-copper bg-copper/10 px-2 py-0.5 rounded-sm">
                  Default
                </span>
              )}
              <div className="font-semibold text-foreground mb-1 pr-16">{addr.fullName}</div>
              <div className="text-sm text-muted-foreground mb-3">{addr.phone}</div>
              <div className="text-sm text-muted-foreground space-y-0.5">
                <div>{addr.line1}</div>
                {addr.line2 && <div>{addr.line2}</div>}
                <div>
                  {addr.city}, {addr.province} {addr.postalCode}
                </div>
                <div>{addr.country}</div>
              </div>

              <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                <button
                  disabled={isPending}
                  onClick={() => toast.info("Edit feature coming soon (Phase 2)")}
                  className="text-xs font-medium text-foreground hover:text-copper transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Edit2 className="h-3 w-3" /> Edit
                </button>
                <button
                  disabled={isPending}
                  onClick={() => handleDelete(addr.id)}
                  className="text-xs font-medium text-destructive hover:text-destructive/80 transition-colors flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
