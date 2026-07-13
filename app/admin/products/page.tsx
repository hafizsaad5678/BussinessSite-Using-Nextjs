import { db } from "@/lib/db";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";

export const metadata = {
  title: "Manage Products - Admin Dashboard",
};

export default async function AdminProductsPage() {
  const allProducts = await db.query.products.findMany({
    with: { category: { columns: { id: true, name: true, slug: true } } },
    orderBy: (products, { desc }) => [desc(products.createdAt)],
  });

  const categories = await db.query.categories.findMany({
    columns: { id: true, name: true, slug: true },
    orderBy: (categories, { asc }) => [asc(categories.name)],
  });

  return <AdminProductsClient allProducts={allProducts} categories={categories} />;
}
