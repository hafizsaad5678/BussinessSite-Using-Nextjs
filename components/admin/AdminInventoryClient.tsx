"use client";

import { useState } from "react";
import { formatPKR } from "@/lib/format";
import { toast } from "sonner";
import { AlertTriangle, Package, Search, ArrowUp, ArrowDown, Download, RefreshCw } from "lucide-react";
import { StockInput } from "@/components/admin/StockInput";
import { updateProductStock } from "@/app/admin/products/actions";
import { useRouter } from "next/navigation";

function exportInventoryCSV(products: any[]) {
  const header = ["Name", "SKU", "Brand", "Category", "Stock", "Threshold", "Price (PKR)", "Stock Value (PKR)", "Status"];
  const rows = products.map((p) => {
    const price = Number(p.discountPricePkr ?? p.pricePkr);
    const stockValue = p.stock * price;
    const isOut = p.stock === 0;
    const isLow = !isOut && p.stock <= p.lowStockThreshold;
    const status = isOut ? "Out of stock" : isLow ? "Low stock" : "OK";
    return [
      `"${(p.name ?? "").replace(/"/g, '""')}"`,
      p.sku ?? "",
      p.brand ?? "",
      p.categories?.name ?? "",
      p.stock,
      p.lowStockThreshold,
      price,
      stockValue,
      status,
    ].join(",");
  });
  const csv = [header.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `inventory-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

type SortKey = "name" | "stock" | "price" | "category";
type SortDir = "asc" | "desc";

function sortProducts(products: any[], key: SortKey, dir: SortDir) {
  return [...products].sort((a, b) => {
    let va: any, vb: any;
    if (key === "name") { va = a.name; vb = b.name; }
    else if (key === "stock") { va = a.stock; vb = b.stock; }
    else if (key === "price") {
      va = Number(a.discountPricePkr ?? a.pricePkr);
      vb = Number(b.discountPricePkr ?? b.pricePkr);
    } else {
      va = a.categories?.name ?? "";
      vb = b.categories?.name ?? "";
    }
    if (va < vb) return dir === "asc" ? -1 : 1;
    if (va > vb) return dir === "asc" ? 1 : -1;
    return 0;
  });
}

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

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <span className="h-3 w-3 inline-block" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3 w-3 inline-block ml-0.5" />
    ) : (
      <ArrowDown className="h-3 w-3 inline-block ml-0.5" />
    );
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
        <SummaryCard
          icon={Package}
          label="Total Products"
          value={totalProducts}
          colorCls="text-copper"
        />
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
          <Search className="h-4 w-4 absolute left-3 top-2.5 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, SKU, or brand…"
            className="w-full rounded-md border border-input bg-background pl-9 pr-3 py-2 text-sm"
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

      <div className="surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th
                  className="text-left px-4 py-3 cursor-pointer hover:text-foreground select-none"
                  onClick={() => toggleSort("name")}
                >
                  Product <SortIcon col="name" />
                </th>
                <th
                  className="text-left px-4 py-3 cursor-pointer hover:text-foreground select-none"
                  onClick={() => toggleSort("category")}
                >
                  Category <SortIcon col="category" />
                </th>
                <th className="text-left px-4 py-3">SKU</th>
                <th
                  className="text-right px-4 py-3 cursor-pointer hover:text-foreground select-none"
                  onClick={() => toggleSort("price")}
                >
                  Price <SortIcon col="price" />
                </th>
                <th
                  className="text-right px-4 py-3 cursor-pointer hover:text-foreground select-none"
                  onClick={() => toggleSort("stock")}
                >
                  Stock <SortIcon col="stock" />
                </th>
                <th className="text-right px-4 py-3">Threshold</th>
                <th className="text-right px-4 py-3">Stock Value</th>
                <th className="text-center px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                    No products found.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const isLow = p.stock > 0 && p.stock <= p.lowStockThreshold;
                  const isOut = p.stock === 0;
                  const stockValue = p.stock * Number(p.discountPricePkr ?? p.pricePkr);

                  return (
                    <tr
                      key={p.id}
                      className={
                        isOut
                          ? "bg-destructive/5"
                          : isLow
                          ? "bg-amber-500/5"
                          : ""
                      }
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium">{p.name}</div>
                        {p.brand && (
                          <div className="text-xs text-muted-foreground">{p.brand}</div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {p.categories?.name ?? "—"}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        {p.sku}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {formatPKR(p.discountPricePkr ?? p.pricePkr)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <StockInput
                          product={p}
                          onSave={(id, stock) => handleStock(id, stock)}
                        />
                      </td>
                      <td className="px-4 py-3 text-right text-muted-foreground">
                        {p.lowStockThreshold}
                      </td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatPKR(stockValue)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {isOut ? (
                          <span className="rounded-full bg-destructive/10 text-destructive px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap">
                            Out of stock
                          </span>
                        ) : isLow ? (
                          <span className="rounded-full bg-amber-500/10 text-amber-600 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap">
                            Low stock
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-500/10 text-emerald-600 px-2.5 py-1 text-[11px] font-semibold">
                            OK
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  colorCls,
  accent = false,
}: {
  icon: any;
  label: string;
  value: number;
  colorCls: string;
  accent?: boolean;
}) {
  return (
    <div className={`surface-card p-5 ${accent ? "ring-1 ring-current/20" : ""}`}>
      <Icon className={`h-5 w-5 mb-3 ${colorCls}`} />
      <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{label}</div>
      <div className="text-display text-2xl">{value}</div>
    </div>
  );
}
