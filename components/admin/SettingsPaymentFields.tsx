import { FormField } from "@/components/ui/form-field";

export type PaymentSettingsForm = {
  bankName?: string | null;
  bankAccountName?: string | null;
  bankAccountNumber?: string | null;
  bankIban?: string | null;
  bankBranch?: string | null;
  easypaisaNumber?: string | null;
  jazzcashNumber?: string | null;
};

type Props<T extends PaymentSettingsForm> = {
  form: T;
  onChange: (form: T) => void;
};

/** Bank/mobile-wallet fields shown on the admin settings page. */
export function SettingsPaymentFields<T extends PaymentSettingsForm>({ form, onChange }: Props<T>) {
  function set<K extends keyof PaymentSettingsForm>(key: K, value: string) {
    onChange({ ...form, [key]: value });
  }

  return (
    <div className="pt-6 border-t border-border mt-6">
      <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-4">
        Payment Methods
      </div>
      <div className="grid sm:grid-cols-2 gap-5 mb-5">
        <FormField
          label="Bank Name"
          htmlFor="bankName"
          value={form.bankName || ""}
          onChange={(e) => set("bankName", e.target.value)}
          placeholder="e.g. HBL"
        />
        <FormField
          label="Account Name"
          htmlFor="bankAccountName"
          value={form.bankAccountName || ""}
          onChange={(e) => set("bankAccountName", e.target.value)}
        />
      </div>
      <div className="grid sm:grid-cols-2 gap-5 mb-5">
        <FormField
          label="Account Number"
          htmlFor="bankAccountNumber"
          value={form.bankAccountNumber || ""}
          onChange={(e) => set("bankAccountNumber", e.target.value)}
        />
        <FormField
          label="IBAN"
          htmlFor="bankIban"
          value={form.bankIban || ""}
          onChange={(e) => set("bankIban", e.target.value)}
        />
      </div>
      <div className="mb-6">
        <FormField
          label="Bank Branch"
          htmlFor="bankBranch"
          value={form.bankBranch || ""}
          onChange={(e) => set("bankBranch", e.target.value)}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <FormField
          label="Easypaisa Number"
          htmlFor="easypaisaNumber"
          value={form.easypaisaNumber || ""}
          onChange={(e) => set("easypaisaNumber", e.target.value)}
          placeholder="03001234567"
        />
        <FormField
          label="JazzCash Number"
          htmlFor="jazzcashNumber"
          value={form.jazzcashNumber || ""}
          onChange={(e) => set("jazzcashNumber", e.target.value)}
          placeholder="03001234567"
        />
      </div>
    </div>
  );
}
