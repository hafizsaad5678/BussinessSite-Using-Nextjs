"use client";

import { useState } from "react";
import { formatPKR } from "@/lib/format";
import { toast } from "sonner";
import { Search } from "lucide-react";
import {
  OrderStatusBadges,
  computeStatusCounts,
} from "@/components/admin/OrderStatusBadges";
import { updateOrderStatusAction, updateOrderTrackingAction } from "@/app/admin/orders/actions";
import { useRouter } from "next/navigation";

const statuses = [
  "pending",
  "payment_verified",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

export function AdminOrdersClient({ allOrders }: { allOrders: any[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<string>("");
  const [search, setSearch] = useState("");

  const orders = allOrders.filter((o) => {
    const matchStatus = !filter || o.status === filter;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      (o.orderNumber ?? "").toLowerCase().includes(q) ||
      (o.email ?? "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const statusCounts = computeStatusCounts(allOrders);

  async function handleStatusChange(order: any, newStatus: string) {
    const promise = updateOrderStatusAction(order.id, newStatus).then((res) => {
      if (res.error) throw new Error(res.error);
      return res;
    });

    toast.promise(promise, {
      loading: "Updating status...",
      success: `Order ${order.orderNumber} updated to ${newStatus}`,
      error: "Failed to update status",
    });
  }

  async function handleTrackingUpdate(orderId: string, courier: string | null, tracking: string | null) {
    const res = await updateOrderTrackingAction(orderId, courier, tracking);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Tracking saved");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end gap-4 flex-wrap">
        <div>
          <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
            Sales
          </div>
          <h1 className="text-display text-4xl">Orders</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {allOrders.length} total · showing {orders.length}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Order # or email…"
              className="rounded-md border border-input bg-background pl-9 pr-3 py-2 text-sm w-52"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <OrderStatusBadges
        counts={statusCounts as any}
        activeFilter={filter}
        onFilter={setFilter}
      />

      <div className="surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="text-left px-4 py-3">Order</th>
                <th className="text-left px-4 py-3">Customer</th>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-right px-4 py-3">Total</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Payment</th>
                <th className="text-left px-4 py-3">Tracking Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                    No orders yet.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-medium">{o.orderNumber}</td>
                    <td className="px-4 py-3 text-muted-foreground">{o.email}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(o.createdAt).toLocaleDateString("en-PK")}
                    </td>
                    <td className="px-4 py-3 text-right">{formatPKR(o.totalPkr)}</td>
                    <td className="px-4 py-3">
                      <select
                        value={o.status}
                        onChange={(e) => {
                          if (e.target.value !== o.status) {
                            handleStatusChange(o, e.target.value);
                          }
                        }}
                        className="rounded-md border border-input bg-background px-2 py-1 text-xs"
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>
                            {s === "payment_verified" ? "✅ Payment Verified" : s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      {o.status === "pending" ? (
                        <button
                          onClick={() => handleStatusChange(o, "payment_verified")}
                          className="inline-flex items-center gap-1 rounded-md bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
                        >
                          ✅ Verify Payment
                        </button>
                      ) : o.status === "payment_verified" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-500/15 text-green-600 px-2.5 py-0.5 text-xs font-semibold">
                          ✅ Verified
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1.5">
                        <input
                          placeholder="Courier (e.g. TCS)"
                          defaultValue={o.courierName || ""}
                          onBlur={(e) =>
                            handleTrackingUpdate(o.id, e.target.value || null, o.trackingNumber)
                          }
                          className="rounded-md border border-input bg-background px-2 py-1 text-xs w-32"
                        />
                        <input
                          placeholder="Tracking ID"
                          defaultValue={o.trackingNumber || ""}
                          onBlur={(e) =>
                            handleTrackingUpdate(o.id, o.courierName, e.target.value || null)
                          }
                          className="rounded-md border border-input bg-background px-2 py-1 text-xs w-32"
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
