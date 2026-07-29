import { ArrowUp, ArrowDown } from "lucide-react";
import { formatPKR } from "@/lib/format";
import { StockInput } from "@/components/admin/StockInput";
import type { SortDir, SortKey } from "@/lib/inventory-utils";

type Props = {
  products: any[];
  sortKey: SortKey;
  sortDir: SortDir;
  onToggleSort: (key: SortKey) => void;
  onStockChange: (id: string, stock: number) => void;
};

const SORTABLE_COLUMNS: { key: SortKey; label: string; align?: "right" }[] = [
  { key: "name", label: "Product" },
  { key: "category", label: "Category" },
];

export function InventoryTable({ products, sortKey, sortDir, onToggleSort, onStockChange }: Props) {
  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <span className="h-3 w-3 inline-block" />;
    return sortDir === "asc" ? (
      <ArrowUp className="h-3 w-3 inline-block ml-0.5" />
    ) : (
      <ArrowDown className="h-3 w-3 inline-block ml-0.5" />
    );
  }

  return (
    <div className="surface-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              {SORTABLE_COLUMNS.map((col) => (
                <th
                  key={col.key}
                  className="text-left px-4 py-3 cursor-pointer hover:text-foreground select-none"
                  onClick={() => onToggleSort(col.key)}
                >
                  {col.label} <SortIcon col={col.key} />
                </th>
              ))}
              <th className="text-left px-4 py-3">SKU</th>
              <th
                className="text-right px-4 py-3 cursor-pointer hover:text-foreground select-none"
                onClick={() => onToggleSort("price")}
              >
                Price <SortIcon col="price" />
              </th>
              <th
                className="text-right px-4 py-3 cursor-pointer hover:text-foreground select-none"
                onClick={() => onToggleSort("stock")}
              >
                Stock <SortIcon col="stock" />
              </th>
              <th className="text-right px-4 py-3">Threshold</th>
              <th className="text-right px-4 py-3">Stock Value</th>
              <th className="text-center px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const isLow = p.stock > 0 && p.stock <= p.lowStockThreshold;
                const isOut = p.stock === 0;
                const stockValue = p.stock * Number(p.discountPricePkr ?? p.pricePkr);

                return (
                  <tr key={p.id} className={isOut ? "bg-destructive/5" : isLow ? "bg-amber-500/5" : ""}>
                    <td className="px-4 py-3">
                      <div className="font-medium">{p.name}</div>
                      {p.brand && <div className="text-xs text-muted-foreground">{p.brand}</div>}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{p.categories?.name ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.sku}</td>
                    <td className="px-4 py-3 text-right">{formatPKR(p.discountPricePkr ?? p.pricePkr)}</td>
                    <td className="px-4 py-3 text-right">
                      <StockInput product={p} onSave={onStockChange} />
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{p.lowStockThreshold}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatPKR(stockValue)}</td>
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
  );
}
