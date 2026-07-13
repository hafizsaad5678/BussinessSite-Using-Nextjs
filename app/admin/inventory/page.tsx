import { db } from "@/lib/db";
import { AdminInventoryClient } from "@/components/admin/AdminInventoryClient";

export const metadata = {
  title: "Warehouse Inventory - Admin Dashboard",
};

export default async function AdminInventoryPage() {
  const products = await db.query.products.findMany({
    columns: {
      id: true,
      name: true,
      sku: true,
      brand: true,
      stock: true,
      lowStockThreshold: true,
      pricePkr: true,
      discountPricePkr: true,
      isActive: true,
    },
    with: { category: { columns: { name: true } } },
    orderBy: (products, { asc }) => [asc(products.stock)],
  });

  return <AdminInventoryClient products={products} />;
}
