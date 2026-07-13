import { getAbandonedCarts } from "@/app/admin/abandoned-carts/actions";
import { AdminAbandonedCartsClient } from "@/components/admin/AdminAbandonedCartsClient";

export const metadata = {
  title: "Abandoned Carts - Admin Dashboard",
};

export default async function AdminAbandonedCartsPage() {
  const allCarts = await getAbandonedCarts();
  return <AdminAbandonedCartsClient allCarts={allCarts} />;
}
