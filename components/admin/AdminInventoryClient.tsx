"use client";

import { useState } from "react";
import { formatPKR } from "@/lib/format";
import { toast } from "sonner";
import { AlertTriangle, Package, Search, Download, RefreshCw } from "lucide-react";
import { updateProductStock } from "@/app/admin/products/actions";
import { useRouter } from "next/navigation";
import { exportInventoryCSV, sortProducts, type SortDir, type SortKey } from "@/lib/inventory-utils";
import { SummaryCard } from "@/components/admin/SummaryCard";
import { InventoryTable } from "@/components/admin/InventoryTable";
import { FormField } from "@/components/ui/form-field";

export function AdminInventoryClient({ products }: { products: any[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [showLowOnly, setShowLowOnly] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("stock");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  async function handleStock(id: string, stock: number) {
    if (Number.isNaN(stock) || stock < 0) return toast.error("Invalid stock value");
    const res = await updateProductStock(id, stock);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Stock updated");
    }
  }

  const totalProducts = products.length;
  const lowStockCount = products.filter((p) => p.stock <= p.lowStockThreshold).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;
  const totalStockValue = products.reduce(
    (sum, p) => sum + p.stock * Number(p.discountPricePkr ?? p.pricePkr),
    0,
  );

  const filtered = sortProducts(
    products.filter((p) => {
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        p.sku.toLowerCase().includes(q.toLowerCase()) ||
        (p.brand ?? "").toLowerCase().includes(q.toLowerCase());
      const matchLow = !showLowOnly || p.stock <= p.lowStockThreshold;
      return matchQ && matchLow;
    }),
    sortKey,
    sortDir,
  );

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end gap-4 flex-wrap">
        <div>
          <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
            Warehouse
          </div>
          <h1 className="text-display text-4xl">Inventory</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {totalProducts} products · stock value {formatPKR(totalStockValue)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.refresh()}
            className="inline-flex items-center gap-2 rounded-md border border-input px-3 py-2 text-sm hover:bg-secondary transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            onClick={() => exportInventoryCSV(filtered)}
            className="inline-flex items-center gap-2 rounded-md border border-input px-3 py-2 text-sm hover:bg-secondary transition-colors"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard icon={Package} label="Total Products" value={totalProducts} colorCls="text-copper" />
        <SummaryCard
          icon={AlertTriangle}
          label="Low Stock"
          value={lowStockCount}
          colorCls="text-amber-500"
          accent={lowStockCount > 0}
        />
        <SummaryCard
          icon={AlertTriangle}
          label="Out of Stock"
          value={outOfStock}
          colorCls="text-destructive"
          accent={outOfStock > 0}
        />
        <div className="surface-card p-5">
          <Package className="h-5 w-5 mb-3 text-emerald-500" />
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
            Stock Value
          </div>
          <div className="text-display text-2xl">{formatPKR(totalStockValue)}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-muted-foreground z-10" />
          <FormField
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, SKU, or brand…"
            className="pl-9"
          />
        </div>
        <button
          onClick={() => setShowLowOnly((v) => !v)}
          className={[
            "inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors",
            showLowOnly
              ? "bg-amber-500/10 border-amber-500/30 text-amber-600"
              : "border-input hover:bg-secondary",
          ].join(" ")}
        >
          <AlertTriangle className="h-4 w-4" />
          {showLowOnly ? "Showing low stock only" : "Show low stock only"}
        </button>
        <span className="text-sm text-muted-foreground">{filtered.length} results</span>
      </div>

      <InventoryTable
        products={filtered}
        sortKey={sortKey}
        sortDir={sortDir}
        onToggleSort={toggleSort}
        onStockChange={handleStock}
      />
    </div>
  );
}
