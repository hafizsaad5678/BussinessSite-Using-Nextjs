import { db } from "@/lib/db";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";

export const metadata = {
  title: "Manage Categories - Admin Dashboard",
};

export default async function AdminCategoriesPage() {
  const cats = await db.query.categories.findMany({
    with: { products: { columns: { id: true } } },
    orderBy: (categories, { asc }) => [asc(categories.sortOrder)],
  });

  return <AdminCategoriesClient cats={cats} />;
}
