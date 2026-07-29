import Link from "next/link";
import { formatPKR } from "@/lib/format";

type Order = { id: string; orderNumber: string; email: string; totalPkr: number | string; status: string };

export function RecentOrdersPanel({ recentOrders }: { recentOrders: Order[] }) {
  return (
    <div className="surface-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-display text-xl">Recent orders</h2>
        <Link href="/admin/orders" className="text-xs text-copper hover:underline">View all</Link>
      </div>
      {recentOrders.length === 0 ? (
        <p className="text-sm text-muted-foreground">No orders yet.</p>
      ) : (
        <div className="divide-y divide-border">
          {recentOrders.map((o) => (
            <div key={o.id} className="py-3 flex justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-medium truncate">{o.orderNumber}</div>
                <div className="text-xs text-muted-foreground truncate">{o.email}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-sm font-semibold">{formatPKR(o.totalPkr)}</div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{o.status}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
