"use client";

import { useState } from "react";
import Image from "next/image";
import { formatPKR } from "@/lib/format";
import { catImg } from "@/lib/cat-images";
import { Search, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ProductEditor, type Category } from "@/components/admin/ProductEditor";
import { AdminToggle } from "@/components/admin/AdminToggle";
import { StockInput } from "@/components/admin/StockInput";
import { ConfirmDialog } from "@/components/site/ConfirmDialog";
import { toggleProductField, updateProductStock, deleteProductAction } from "@/app/admin/products/actions";
import { useRouter } from "next/navigation";

export function AdminProductsClient({
  allProducts,
  categories,
}: {
  allProducts: any[];
  categories: Category[];
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [editing, setEditing] = useState<any | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const filtered = allProducts.filter(
    (p) =>
      (!q ||
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        p.sku.toLowerCase().includes(q.toLowerCase())) &&
      (!categoryFilter || p.category?.slug === categoryFilter),
  );

  async function handleToggle(id: string, field: "isActive" | "isFeatured", value: boolean) {
    const res = await toggleProductField(id, field, value);
    if (res.error) toast.error(res.error);
  }

  async function handleStock(id: string, stock: number) {
    if (Number.isNaN(stock) || stock < 0) return toast.error("Invalid stock value");
    const res = await updateProductStock(id, stock);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Stock updated");
    }
  }

  async function handleRemove() {
    if (!confirmId) return;
    const res = await deleteProductAction(confirmId);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Product deleted");
    }
    setConfirmId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end gap-4 flex-wrap">
        <div>
          <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
            Catalog
          </div>
          <h1 className="text-display text-4xl">Products</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search…"
              className="rounded-md border border-input bg-background pl-9 pr-3 py-2 text-sm w-64"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm w-48"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => setShowNew(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-4 py-2 text-sm font-medium "
          >
            <Plus className="h-4 w-4" /> New product
          </button>
        </div>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="text-left px-4 py-3">Product</th>
                <th className="text-left px-4 py-3">Category</th>
                <th className="text-right px-4 py-3">Price</th>
                <th className="text-right px-4 py-3">Stock</th>
                <th className="text-center px-4 py-3">Active</th>
                <th className="text-center px-4 py-3">Featured</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((p) => {
                const imgUrl = p.coverImageUrl || catImg[p.category?.slug ?? ""];
                return (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {imgUrl ? (
                          <Image
                            src={imgUrl}
                            alt=""
                            width={40}
                            height={40}
                            className="h-10 w-10 rounded object-cover bg-steel/30 shrink-0"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded bg-steel/30 shrink-0" />
                        )}
                        <div>
                          <div className="font-medium">{p.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {p.sku} · {p.brand}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {p.category?.name ?? "—"}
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
                    <td className="px-4 py-3 text-center">
                      <AdminToggle
                        checked={p.isActive}
                        onChange={(v) => handleToggle(p.id, "isActive", v)}
                      />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <AdminToggle
                        checked={p.isFeatured}
                        onChange={(v) => handleToggle(p.id, "isFeatured", v)}
                      />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => setEditing(p)}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mr-3"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => setConfirmId(p.id)}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {(showNew || editing) && (
        <ProductEditor
          initial={editing}
          categories={categories}
          onClose={() => {
            setShowNew(false);
            setEditing(null);
          }}
          onSaved={() => {
            setShowNew(false);
            setEditing(null);
            router.refresh();
          }}
        />
      )}

      <ConfirmDialog
        open={!!confirmId}
        title="Delete product?"
        description="This cannot be undone. The product will be permanently removed from the catalog."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleRemove}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
}
