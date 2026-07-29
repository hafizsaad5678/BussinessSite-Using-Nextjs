export type SortKey = "name" | "stock" | "price" | "category";
export type SortDir = "asc" | "desc";

export function exportInventoryCSV(products: any[]) {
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

export function sortProducts(products: any[], key: SortKey, dir: SortDir) {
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
