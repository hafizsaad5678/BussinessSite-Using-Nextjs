import type { SalesData } from "@/components/admin/SalesMetrics";

export type RangeKey = "7d" | "30d" | "month" | "all";

export const RANGE_LABELS: Record<RangeKey, string> = {
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  month: "This month",
  all: "All time",
};

export const STATUS_COLORS: Record<string, string> = {
  pending: "#94a3b8", paid: "#22c55e", processing: "#f59e0b",
  shipped: "#3b82f6", delivered: "#10b981", cancelled: "#ef4444", refunded: "#f43f5e",
};

export function getRangeStart(key: RangeKey): Date | null {
  const now = new Date();
  if (key === "7d") { const d = new Date(now); d.setDate(d.getDate() - 7); return d; }
  if (key === "30d") { const d = new Date(now); d.setDate(d.getDate() - 30); return d; }
  if (key === "month") { return new Date(now.getFullYear(), now.getMonth(), 1); }
  return null; // all time
}

export function filterOrdersByRange(orders: any[], key: RangeKey) {
  const start = getRangeStart(key);
  if (!start) return orders;
  return orders.filter((o) => new Date(o.createdAt) >= start);
}

export function buildRevenueChart(orders: any[], range: RangeKey) {
  const days = range === "7d" ? 7 : range === "month" ? new Date().getDate() : 30;
  const map: Record<string, number> = {};
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toLocaleDateString("en-PK", { day: "2-digit", month: "short" });
    map[key] = 0;
  }
  orders.forEach((o) => {
    const key = new Date(o.createdAt).toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "short",
    });
    if (key in map) map[key] += Number(o.totalPkr);
  });
  return Object.entries(map).map(([date, revenue]) => ({ date, revenue }));
}

export function buildStatusChart(orders: any[]) {
  const map: Record<string, number> = {};
  orders.forEach((o) => { map[o.status] = (map[o.status] ?? 0) + 1; });
  return Object.entries(map).map(([name, value]) => ({ name, value }));
}

export function computeSales(orders: any[]): SalesData {
  const grossSales = orders.reduce((s, o) => s + Number(o.subtotalPkr ?? o.totalPkr ?? 0), 0);
  const shippingCollected = orders.reduce((s, o) => s + Number(o.shippingPkr ?? 0), 0);
  const discountsGiven = orders.reduce((s, o) => s + Number(o.discountPkr ?? 0), 0);
  const netSales = grossSales - discountsGiven;
  const totalRevenue = netSales + shippingCollected;
  const estimatedCost = 0;
  return { grossSales, shippingCollected, discountsGiven, netSales, totalRevenue, estimatedCost, profit: totalRevenue };
}

export function computeTopProducts(orderItems: any[]) {
  const productMap: Record<string, { name: string; revenue: number; qty: number }> = {};
  (orderItems ?? []).forEach((oi: any) => {
    const key = oi.productId ?? oi.productName;
    if (!productMap[key]) productMap[key] = { name: oi.productName, revenue: 0, qty: 0 };
    productMap[key].revenue += Number(oi.subtotalPkr);
    productMap[key].qty += Number(oi.quantity);
  });
  return Object.values(productMap).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
}

export const CHART_TOOLTIP_STYLE = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  fontSize: 12,
};
