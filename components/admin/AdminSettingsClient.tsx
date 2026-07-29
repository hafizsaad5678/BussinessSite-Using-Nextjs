"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { updateSiteSettingsAction } from "@/app/admin/settings/actions";
import { FormField, FormTextarea } from "@/components/ui/form-field";
import { SettingsPaymentFields } from "@/components/admin/SettingsPaymentFields";
import { SettingsShippingReference } from "@/components/admin/SettingsShippingReference";

type SettingsForm = {
  companyName: string;
  phone: string;
  tagline: string;
  whatsapp: string;
  email: string;
  address: string;
  bankName?: string | null;
  bankAccountName?: string | null;
  bankAccountNumber?: string | null;
  bankIban?: string | null;
  bankBranch?: string | null;
  easypaisaNumber?: string | null;
  jazzcashNumber?: string | null;
  mapUrl?: string | null;
};

function extractMapUrl(pasted: string): string {
  const url = pasted.trim();
  const srcMatch = url.match(/src=["']([^"']+)["']/);
  return srcMatch ? srcMatch[1] : url;
}

export function AdminSettingsClient({ initialSettings }: { initialSettings: SettingsForm }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(initialSettings);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const phoneDigits = form.phone.replace(/[\s+\-()]/g, "");
    if (!/^\d{9,11}$/.test(phoneDigits)) {
      toast.error("Phone number must be 9–11 digits");
      return;
    }

    if (!/^\d{10,13}$/.test(form.whatsapp)) {
      toast.error("WhatsApp number must be digits only with country code (e.g. 923001234567)");
      return;
    }

    if (!form.email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }

    setLoading(true);
    const res = await updateSiteSettingsAction(form);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success("Settings updated successfully");
    router.refresh();
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
          Configuration
        </div>
        <h1 className="text-display text-4xl">Site Settings</h1>
      </div>

      <form onSubmit={handleSubmit} className="surface-card p-6 space-y-5">
        <div className="grid sm:grid-cols-2 gap-5">
          <FormField
            label="Company Name"
            htmlFor="companyName"
            required
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
          />
          <div>
            <FormField
              label="Phone Number"
              htmlFor="phone"
              required
              inputMode="numeric"
              value={form.phone}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 11);
                setForm({ ...form, phone: digits });
              }}
              placeholder="03001234567"
            />
            <span className="text-[10px] text-muted-foreground">
              Digits only, 9–11 digits (e.g. 03001234567)
            </span>
          </div>
        </div>

        <FormField
          label="Tagline"
          htmlFor="tagline"
          required
          value={form.tagline}
          onChange={(e) => setForm({ ...form, tagline: e.target.value })}
        />

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <FormField
              label="WhatsApp Number"
              htmlFor="whatsapp"
              required
              inputMode="numeric"
              value={form.whatsapp}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 13);
                setForm({ ...form, whatsapp: digits });
              }}
            />
            <span className="text-[10px] text-muted-foreground">
              Country code without + (e.g. 923001234567)
            </span>
          </div>
          <FormField
            label="Email Address"
            htmlFor="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <FormTextarea
          label="Address"
          htmlFor="address"
          required
          rows={3}
          className="resize-none"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
        />

        <div>
          <FormField
            label="Google Maps Embed URL (for Contact Page)"
            htmlFor="mapUrl"
            placeholder="Paste Google Maps embed code or URL — we'll extract it automatically"
            value={form.mapUrl || ""}
            onChange={(e) => setForm({ ...form, mapUrl: extractMapUrl(e.target.value) })}
          />
          <p className="text-[11px] text-muted-foreground mt-1">
            Go to Google Maps → Share → &quot;Embed a map&quot; → paste the entire embed code or just the URL
          </p>
        </div>

        <SettingsPaymentFields form={form} onChange={setForm} />

        <div className="pt-4 border-t border-border flex justify-end">
          <button
            disabled={loading}
            type="submit"
            className="rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-5 py-2.5 text-sm font-medium transition"
          >
            {loading ? "Saving..." : "Save settings"}
          </button>
        </div>
      </form>

      <SettingsShippingReference />
    </div>
  );
}
