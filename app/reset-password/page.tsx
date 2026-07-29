"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { resetPasswordWithToken } from "@/lib/auth/actions";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!token) {
      return toast.error("Invalid or missing reset link.");
    }
    const f = new FormData(e.currentTarget);
    const pwd = String(f.get("password") ?? "");
    if (pwd.length < 8) return toast.error("Password must be at least 8 characters");

    setLoading(true);
    try {
      const { error } = await resetPasswordWithToken(token, pwd);
      if (error) throw new Error(error);
      toast.success("Password updated.");
      router.push("/auth?mode=signin");
    } catch (err: any) {
      toast.error(err.message ?? "Could not reset password");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <section className="container-page py-20 max-w-md">
        <h1 className="text-display text-3xl mb-2">Invalid reset link</h1>
        <p className="text-muted-foreground text-sm">
          This password reset link is invalid or has expired. Please request a new one from the sign-in page.
        </p>
      </section>
    );
  }

  return (
    <section className="container-page py-20 max-w-md">
      <h1 className="text-display text-3xl mb-2">Set a new password</h1>
      <p className="text-muted-foreground text-sm mb-8">
        Choose a new password for your account.
      </p>

      <form onSubmit={submit} className="surface-card p-6 space-y-4">
        <div>
          <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
            New password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            minLength={8}
            required
            aria-required="true"
            className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm"
          />
        </div>
        <button
          disabled={loading}
          className="w-full rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-5 py-3 text-sm font-medium disabled:opacity-60"
        >
          {loading ? "..." : "Update password"}
        </button>
      </form>
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center">Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
