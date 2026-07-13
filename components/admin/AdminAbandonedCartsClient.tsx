"use client";

import { useState } from "react";
import { formatPKR } from "@/lib/format";
import { ShoppingCart, Send, RefreshCw, Clock, Filter } from "lucide-react";
import { toast } from "sonner";
import { CartUser, sendCartReminderAction } from "@/app/admin/abandoned-carts/actions";
import { useRouter } from "next/navigation";

type AgeFilter = "all" | "1h" | "24h" | "48h";

const AGE_LABELS: Record<AgeFilter, string> = {
  all: "All",
  "1h": "1h+",
  "24h": "24h+",
  "48h": "48h+",
};

const AGE_MS: Record<AgeFilter, number> = {
  all: 0,
  "1h": 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
  "48h": 48 * 60 * 60 * 1000,
};

export function AdminAbandonedCartsClient({ allCarts }: { allCarts: CartUser[] }) {
  const router = useRouter();
  const [ageFilter, setAgeFilter] = useState<AgeFilter>("all");
  const [sendingId, setSendingId] = useState<string | null>(null);
  const [sentIds, setSentIds] = useState<Set<string>>(new Set());

  const carts = allCarts.filter((c) => {
    if (ageFilter === "all") return true;
    const ms = Date.now() - new Date(c.oldest_item_at).getTime();
    return ms >= AGE_MS[ageFilter];
  });

  const hoursAgo = (iso: string) =>
    Math.round((Date.now() - new Date(iso).getTime()) / 3_600_000);

  async function handleSend(cart: CartUser) {
    setSendingId(cart.user_id);
    const res = await sendCartReminderAction(cart);
    setSendingId(null);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success(`Reminder sent to ${cart.email}`);
      setSentIds((prev) => new Set(prev).add(cart.user_id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
            Marketing
          </div>
          <h1 className="text-display text-4xl">Abandoned carts</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {allCarts.length} cart{allCarts.length !== 1 && "s"} with items · showing{" "}
            {carts.length}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-md border border-input overflow-hidden">
            <span className="px-2 text-xs text-muted-foreground">
              <Filter className="h-3.5 w-3.5" />
            </span>
            {(["all", "1h", "24h", "48h"] as AgeFilter[]).map((f) => (
              <button
                key={f}
                onClick={() => setAgeFilter(f)}
                className={`px-3 py-1.5 text-xs font-medium transition ${
                  ageFilter === f ? "bg-copper text-copper-foreground" : "hover:bg-secondary"
                }`}
              >
                {AGE_LABELS[f]}
              </button>
            ))}
          </div>

          <button
            onClick={() => router.refresh()}
            className="inline-flex items-center gap-2 rounded-md border border-input px-3 py-2 text-sm hover:bg-secondary transition-colors"
            aria-label="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {carts.length === 0 ? (
        <div className="surface-card p-16 text-center space-y-3">
          <ShoppingCart className="h-10 w-10 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">
            {allCarts.length === 0
              ? "No carts with items found."
              : `No carts older than ${AGE_LABELS[ageFilter]}.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {carts.map((cart) => {
            const isSending = sendingId === cart.user_id;
            const alreadySent = sentIds.has(cart.user_id);
            const hasEmail = !cart.email.startsWith("user-");

            return (
              <div
                key={cart.user_id}
                className="surface-card p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sm truncate">
                    {cart.full_name ?? cart.email}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {cart.email}
                    {!hasEmail && (
                      <span className="ml-1.5 text-amber-500">(no email no orders placed yet)</span>
                    )}
                  </div>
                  <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <ShoppingCart className="h-3.5 w-3.5" />
                      {cart.item_count} item{cart.item_count !== 1 && "s"}
                    </span>
                    <span className="font-semibold text-foreground">
                      {formatPKR(cart.cart_value)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {hoursAgo(cart.oldest_item_at)}h ago
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {alreadySent && (
                    <span className="text-xs text-success">Reminder sent ✓</span>
                  )}
                  <button
                    onClick={() => handleSend(cart)}
                    disabled={isSending || alreadySent || !hasEmail}
                    title={!hasEmail ? "No email available — customer has not placed an order yet" : undefined}
                    className="inline-flex items-center gap-2 rounded-md bg-copper px-4 py-2 text-sm font-medium text-copper-foreground disabled:opacity-40"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {isSending ? "Sending…" : "Send reminder"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
