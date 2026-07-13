"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updateProfileAction } from "@/lib/data/profile-actions";

type Props = {
  email: string;
  initialFullName: string;
  initialPhone: string;
};

export function ProfileClient({ email, initialFullName, initialPhone }: Props) {
  const [isPending, startTransition] = useTransition();
  const [fullName, setFullName] = useState(initialFullName);
  
  // strip anything that isn't a digit on load so existing bad values are cleaned
  const [phone, setPhone] = useState(
    initialPhone.replace(/\D/g, "").slice(0, 11)
  );
  const [phoneErr, setPhoneErr] = useState<string | null>(null);

  function handlePhone(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 11);
    setPhone(digits);
    if (digits && digits.length < 9) {
      setPhoneErr("Phone must be 9–11 digits");
    } else {
      setPhoneErr(null);
    }
  }

  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (phone && phone.length < 9) {
      return toast.error("Phone number must be 9–11 digits");
    }

    startTransition(async () => {
      const result = await updateProfileAction(fullName, phone);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Profile updated");
      }
    });
  }

  return (
    <div className="surface-card p-6 md:p-8 max-w-xl">
      <h2 className="text-display text-2xl mb-1">Your profile</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Keep this up to date so we can reach you about your orders.
      </p>
      
      <form onSubmit={save} className="space-y-4">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
            Full name
          </label>
          <input
            name="full_name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Phone — controlled, digits only */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
            Phone
          </label>
          <input
            name="phone"
            value={phone}
            onChange={(e) => handlePhone(e.target.value)}
            placeholder="03001234567 (9–11 digits)"
            inputMode="numeric"
            className={`w-full rounded-md border px-3 py-2.5 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring ${
              phoneErr ? "border-destructive focus:ring-destructive" : "border-input"
            }`}
          />
          {phoneErr && <p className="text-xs text-destructive mt-1">{phoneErr}</p>}
          <p className="text-[10px] text-muted-foreground mt-1">Digits only, e.g. 03001234567</p>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
            Email
          </label>
          <input
            value={email}
            readOnly
            className="w-full rounded-md border border-input bg-secondary/50 px-3 py-2.5 text-sm text-muted-foreground"
          />
        </div>
        
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-5 py-2.5 text-sm font-medium disabled:opacity-60"
        >
          {isPending ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
