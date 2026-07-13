"use client";

/**
 * OrderStatusNotifier
 * Polls the user's recent orders every 30 seconds and shows a toast
 * when an order status changes (replaces the Supabase real-time version).
 */
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Package, Truck, CheckCircle2, XCircle } from "lucide-react";

const STATUS_MESSAGES: Record<string, { title: string; desc: string }> = {
  paid: {
    title: "Payment confirmed",
    desc: "Your payment has been received. We're preparing your order.",
  },
  processing: {
    title: "Order in progress",
    desc: "Your geyser is being prepared for dispatch.",
  },
  shipped: {
    title: "Your order is on the way!",
    desc: "Your geyser has been shipped. Expect delivery in 1–3 days.",
  },
  delivered: {
    title: "Order delivered",
    desc: "Your order has been delivered. Enjoy your new geyser!",
  },
  cancelled: {
    title: "Order cancelled",
    desc: "Your order has been cancelled. Contact us if this is a mistake.",
  },
  refunded: {
    title: "Refund processed",
    desc: "Your refund has been processed.",
  },
};

function statusIcon(status: string) {
  if (status === "shipped") return <Truck className="h-4 w-4 text-primary" />;
  if (status === "delivered" || status === "paid")
    return <CheckCircle2 className="h-4 w-4 text-success" />;
  if (status === "processing")
    return <Package className="h-4 w-4 text-copper" />;
  return <XCircle className="h-4 w-4 text-destructive" />;
}

const POLL_INTERVAL = 30_000; // 30 s

export function OrderStatusNotifier() {
  // Track last-seen statuses per order id so we only toast on changes
  const seenStatuses = useRef<Record<string, string>>({});

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const res = await fetch("/api/orders/recent", { credentials: "include" });
        if (!res.ok) return;
        const orders: { id: string; orderNumber: string; status: string }[] =
          await res.json();

        for (const order of orders) {
          const prev = seenStatuses.current[order.id];
          if (prev === undefined) {
            // First load — just record without toasting
            seenStatuses.current[order.id] = order.status;
            continue;
          }
          if (prev !== order.status) {
            seenStatuses.current[order.id] = order.status;
            const msg = STATUS_MESSAGES[order.status];
            if (msg) {
              toast(msg.title, {
                description: `Order ${order.orderNumber} — ${msg.desc}`,
                icon: statusIcon(order.status),
                duration: 8000,
                action: {
                  label: "View order",
                  onClick: () => {
                    window.location.href = "/account/orders";
                  },
                },
              });
            }
          }
        }
      } catch {
        // Silently ignore polling errors
      } finally {
        timer = setTimeout(poll, POLL_INTERVAL);
      }
    }

    poll();
    return () => clearTimeout(timer);
  }, []);

  return null;
}
