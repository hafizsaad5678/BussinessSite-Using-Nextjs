"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { formatPKR } from "@/lib/format";
import { Package, ShoppingCart, TrendingUp, Users, BarChart2, FileDown } from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { SalesMetrics, type SalesData } from "@/components/admin/SalesMetrics";
import { computeStatusCounts } from "@/components/admin/OrderStatusBadges";
import { downloadReportPDF, type ReportData } from "./lib/report-pdf";

type RangeKey = "7d" | "30d" | "month" | "all";

const RANGE_LABELS: Record<RangeKey, string> = {
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  month: "This month",
  all: "All time",
};

function getRangeStart(key: RangeKey): Date | null {
  const now = new Date();
  if (key === "7d") { const d = new Date(now); d.setDate(d.getDate() - 7); return d; }
  if (key === "30d") { const d = new Date(now); d.setDate(d.getDate() - 30); return d; }
  if (key === "month") { return new Date(now.getFullYear(), now.getMonth(), 1); }
  return null; // all time
}

function filterOrdersByRange(orders: any[], key: RangeKey) {
  const start = getRangeStart(key);
  if (!start) return orders;
  return orders.filter((o) => new Date(o.createdAt) >= start);
}

function buildRevenueChart(orders: any[], range: RangeKey) {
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

function buildStatusChart(orders: any[]) {
  const map: Record<string, number> = {};
  orders.forEach((o) => { map[o.status] = (map[o.status] ?? 0) + 1; });
  return Object.entries(map).map(([name, value]) => ({ name, value }));
}

function computeSales(orders: any[], products: any[] = []): SalesData {
  const grossSales = orders.reduce((s, o) => s + Number(o.subtotalPkr ?? o.totalPkr ?? 0), 0);
  const shippingCollected = orders.reduce((s, o) => s + Number(o.shippingPkr ?? 0), 0);
  const discountsGiven = orders.reduce((s, o) => s + Number(o.discountPkr ?? 0), 0);
  const netSales = grossSales - discountsGiven;
  const totalRevenue = netSales + shippingCollected;
  const estimatedCost = 0;
  return { grossSales, shippingCollected, discountsGiven, netSales, totalRevenue, estimatedCost, profit: totalRevenue };
}

const STATUS_COLORS: Record<string, string> = {
  pending: "#94a3b8", paid: "#22c55e", processing: "#f59e0b",
  shipped: "#3b82f6", delivered: "#10b981", cancelled: "#ef4444", refunded: "#f43f5e",
};

type DashboardData = {
  orders: any[];
  products: any[];
  lowStock: any[];
  recentOrders: any[];
  customersCount: number;
  orderItems: any[];
};

export function DashboardClient({ data }: { data: DashboardData }) {
  const [range, setRange] = useState<RangeKey>("30d");

  const { orders, products, lowStock, recentOrders, customersCount, orderItems } = data;

  const topProductsAll = useMemo(() => {
    const productMap: Record<string, { name: string; revenue: number; qty: number }> = {};
    (orderItems ?? []).forEach((oi: any) => {
      const key = oi.productId ?? oi.productName;
      if (!productMap[key]) productMap[key] = { name: oi.productName, revenue: 0, qty: 0 };
      productMap[key].revenue += Number(oi.subtotalPkr);
      productMap[key].qty += Number(oi.quantity);
    });
    return Object.values(productMap).sort((a, b) => b.revenue - a.revenue).slice(0, 6);
  }, [orderItems]);

  const rangedOrders = useMemo(() => filterOrdersByRange(orders, range), [orders, range]);
  const salesData = useMemo(() => computeSales(rangedOrders, products), [rangedOrders, products]);
  const revenueData = useMemo(() => buildRevenueChart(rangedOrders, range), [rangedOrders, range]);
  const statusData = useMemo(() => buildStatusChart(rangedOrders), [rangedOrders]);
  const totalRevenue = useMemo(() => rangedOrders.reduce((s, o) => s + Number(o.totalPkr), 0), [rangedOrders]);

  function handleDownloadReport() {
    const now = new Date();
    const reportData: ReportData = {
      period: {
        from: getRangeStart(range)?.toLocaleDateString("en-PK", { day: "2-digit", month: "short", year: "numeric" }) ?? "All time",
        to: now.toLocaleDateString("en-PK", { day: "2-digit", month: "short", year: "numeric" }),
      },
      sales: salesData,
      orderCounts: Object.fromEntries(
        Object.entries(computeStatusCounts(rangedOrders)).filter(([k]) => k !== "total"),
      ),
      topProducts: topProductsAll,
      inventory: products.map((p) => ({
        name: p.name,
        sku: p.sku,
        stock: p.stock,
        price_pkr: Number(p.discountPricePkr ?? p.pricePkr),
        low_stock_threshold: p.lowStockThreshold,
      })),
      generatedAt: now.toLocaleString("en-PK"),
    };
    downloadReportPDF(reportData, "Asif Brothers");
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">Overview</div>
          <h1 className="text-display text-4xl">Analytics Dashboard</h1>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex rounded-md border border-input overflow-hidden">
            {(Object.keys(RANGE_LABELS) as RangeKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setRange(key)}
                className={[
                  "px-3 py-1.5 text-xs font-medium transition-colors",
                  range === key ? "bg-copper text-white" : "hover:bg-secondary",
                ].join(" ")}
              >
                {RANGE_LABELS[key]}
              </button>
            ))}
          </div>
          <button
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-2 rounded-md border border-input px-3 py-1.5 text-sm hover:bg-secondary transition-colors"
          >
            <FileDown className="h-4 w-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={TrendingUp} label="Revenue" value={formatPKR(totalRevenue)} />
        <Stat icon={ShoppingCart} label="Orders" value={rangedOrders.length.toLocaleString()} />
        <Stat icon={Package} label="Products" value={products.length.toLocaleString()} />
        <Stat icon={Users} label="Customers" value={customersCount.toLocaleString()} />
      </div>

      {/* Sales metrics */}
      <div>
        <h2 className="text-display text-xl mb-4">Sales Breakdown <span className="text-sm font-sans text-muted-foreground">— {RANGE_LABELS[range]}</span></h2>
        <SalesMetrics data={salesData} />
      </div>

      {/* Revenue area chart */}
      <div className="surface-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-display text-xl">Revenue — {RANGE_LABELS[range]}</h2>
          <span className="text-xs text-muted-foreground">{formatPKR(totalRevenue)} total</span>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={revenueData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#b87333" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#b87333" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} interval={Math.floor(revenueData.length / 6)} />
            <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickFormatter={(v) => `Rs ${(v / 1000).toFixed(0)}k`} />
            <Tooltip
              contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
              formatter={(v: any) => [formatPKR(v), "Revenue"]}
            />
            <Area type="monotone" dataKey="revenue" stroke="#b87333" strokeWidth={2} fill="url(#revGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top products */}
        <div className="surface-card p-6">
          <div className="flex items-center gap-2 mb-5">
            <BarChart2 className="h-4 w-4 text-copper" />
            <h2 className="text-display text-xl">Top products by revenue</h2>
          </div>
          {topProductsAll.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sales data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={topProductsAll} layout="vertical" margin={{ left: 8, right: 16, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} width={100} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={(v: any) => [formatPKR(v), "Revenue"]} />
                <Bar dataKey="revenue" fill="#b87333" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Order status pie */}
        <div className="surface-card p-6">
          <h2 className="text-display text-xl mb-5">Orders by status — {RANGE_LABELS[range]}</h2>
          {statusData.length === 0 ? (
            <p className="text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }: any) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`} labelLine={false}>
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? "#94a3b8"} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent orders */}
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

        {/* Low stock */}
        <div className="surface-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-display text-xl">Low stock alerts</h2>
            {lowStock.length > 0 && (
              <span className="rounded-full bg-destructive/10 text-destructive text-xs font-semibold px-2.5 py-1">
                {lowStock.length} items
              </span>
            )}
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted-foreground">All products well stocked.</p>
          ) : (
            <div className="space-y-2">
              {lowStock.map((p: any) => (
                <div key={p.id} className="flex justify-between items-center py-2.5 border-b border-border last:border-0">
                  <div>
                    <div className="text-sm font-medium">{p.name}</div>
                    <div className="text-xs text-muted-foreground font-mono">{p.sku}</div>
                  </div>
                  <span className="rounded-full bg-destructive/10 text-destructive px-2.5 py-0.5 text-xs font-semibold">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, accent }: { icon: any; label: string; value: string; accent?: boolean }) {
  return (
    <div className={`surface-card p-5 ${accent ? "ring-1 ring-destructive/30" : ""}`}>
      <Icon className={`h-5 w-5 mb-3 ${accent ? "text-destructive" : "text-copper"}`} />
      <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{label}</div>
      <div className="text-display text-2xl">{value}</div>
    </div>
  );
}
