"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { formatPKR } from "@/lib/format";

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  totalPkr: string | number;
  createdAt: string | Date;
};

export function OrdersClient({ initialOrders }: { initialOrders: Order[] }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-display text-2xl mb-1">Order History</h2>
        <p className="text-sm text-muted-foreground">
          View your past orders and their status.
        </p>
      </div>

      {initialOrders.length === 0 ? (
        <div className="surface-card p-12 text-center flex flex-col items-center">
          <p className="text-muted-foreground mb-4">You haven't placed any orders yet.</p>
          <Link
            href="/shop"
            className="rounded-md bg-copper text-copper-foreground hover:bg-copper/90 transition-colors px-6 py-2.5 text-sm font-medium"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="surface-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase tracking-wider text-muted-foreground bg-secondary/50 border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-semibold">Order</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Total</th>
                  <th className="px-6 py-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {initialOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-6 py-4 font-medium">{o.orderNumber}</td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-[10px] font-medium uppercase tracking-wider bg-secondary text-secondary-foreground border border-border">
                        {o.status.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-copper">
                      {formatPKR(o.totalPkr)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/invoice/${o.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-copper hover:text-copper/80"
                      >
                        View Invoice <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
