"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { changePasswordAction } from "@/lib/data/profile-actions";
import { FormField } from "@/components/ui/form-field";

export function PasswordClient() {
  const [isPending, startTransition] = useTransition();
  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newPass !== confirmPass) {
      return toast.error("New passwords do not match");
    }
    if (newPass.length < 8) {
      return toast.error("New password must be at least 8 characters");
    }

    startTransition(async () => {
      const res = await changePasswordAction(oldPass, newPass);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Password changed successfully");
        setOldPass("");
        setNewPass("");
        setConfirmPass("");
      }
    });
  }

  return (
    <div className="space-y-6 max-w-md">
      <div>
        <h2 className="text-display text-2xl mb-1">Change Password</h2>
        <p className="text-sm text-muted-foreground">
          Update your account password securely.
        </p>
      </div>

      <div className="surface-card p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField
            label="Current password"
            htmlFor="old-password"
            type="password"
            required
            value={oldPass}
            onChange={(e) => setOldPass(e.target.value)}
          />

          <FormField
            label="New password"
            htmlFor="new-password"
            type="password"
            required
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
          />

          <FormField
            label="Confirm new password"
            htmlFor="confirm-password"
            type="password"
            required
            value={confirmPass}
            onChange={(e) => setConfirmPass(e.target.value)}
          />

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-5 py-2.5 text-sm font-medium disabled:opacity-60 mt-2"
          >
            {isPending ? "Updating..." : "Update password"}
          </button>
        </form>
      </div>
    </div>
  );
}
