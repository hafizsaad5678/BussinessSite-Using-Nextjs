"use client";

import { useState, useMemo } from "react";
import { formatPKR } from "@/lib/format";
import { BRAND } from "@/lib/config";
import { Package, ShoppingCart, TrendingUp, Users, FileDown } from "lucide-react";
import { SalesMetrics } from "@/components/admin/SalesMetrics";
import { SummaryCard } from "@/components/admin/SummaryCard";
import { computeStatusCounts } from "@/components/admin/OrderStatusBadges";
import { RevenueAreaChart } from "@/components/admin/dashboard/RevenueAreaChart";
import { TopProductsChart } from "@/components/admin/dashboard/TopProductsChart";
import { OrderStatusChart } from "@/components/admin/dashboard/OrderStatusChart";
import { RecentOrdersPanel } from "@/components/admin/dashboard/RecentOrdersPanel";
import { LowStockPanel } from "@/components/admin/dashboard/LowStockPanel";
import {
  RANGE_LABELS,
  buildRevenueChart,
  buildStatusChart,
  computeSales,
  computeTopProducts,
  filterOrdersByRange,
  getRangeStart,
  type RangeKey,
} from "@/lib/dashboard-utils";
import { downloadReportPDF, type ReportData } from "./lib/report-pdf";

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

  const topProductsAll = useMemo(() => computeTopProducts(orderItems), [orderItems]);
  const rangedOrders = useMemo(() => filterOrdersByRange(orders, range), [orders, range]);
  const salesData = useMemo(() => computeSales(rangedOrders), [rangedOrders]);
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
    downloadReportPDF(reportData, BRAND.name);
  }

  return (
    <div className="space-y-8">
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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard icon={TrendingUp} label="Revenue" value={formatPKR(totalRevenue)} colorCls="text-copper" />
        <SummaryCard icon={ShoppingCart} label="Orders" value={rangedOrders.length.toLocaleString()} colorCls="text-copper" />
        <SummaryCard icon={Package} label="Products" value={products.length.toLocaleString()} colorCls="text-copper" />
        <SummaryCard icon={Users} label="Customers" value={customersCount.toLocaleString()} colorCls="text-copper" />
      </div>

      <div>
        <h2 className="text-display text-xl mb-4">
          Sales Breakdown <span className="text-sm font-sans text-muted-foreground">— {RANGE_LABELS[range]}</span>
        </h2>
        <SalesMetrics data={salesData} />
      </div>

      <RevenueAreaChart revenueData={revenueData} totalRevenue={totalRevenue} range={range} />

      <div className="grid lg:grid-cols-2 gap-6">
        <TopProductsChart topProducts={topProductsAll} />
        <OrderStatusChart statusData={statusData} range={range} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <RecentOrdersPanel recentOrders={recentOrders} />
        <LowStockPanel lowStock={lowStock} />
      </div>
    </div>
  );
}
