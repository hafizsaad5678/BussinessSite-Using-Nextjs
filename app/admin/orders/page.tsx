import { getAllOrders } from "@/lib/data/orders";
import { AdminOrdersClient } from "@/components/admin/AdminOrdersClient";

export const metadata = {
  title: "Manage Orders - Admin Dashboard",
};

export default async function AdminOrdersPage() {
  const allOrders = await getAllOrders();
  return <AdminOrdersClient allOrders={allOrders} />;
}
