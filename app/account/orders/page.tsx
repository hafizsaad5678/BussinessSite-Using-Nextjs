import { getUser } from "@/lib/auth/session";
import { getUserOrders } from "@/lib/data/orders";
import { OrdersClient } from "./OrdersClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Order History — My Account",
};

export default async function AccountOrdersPage() {
  const user = await getUser();
  if (!user) return null;

  const orders = await getUserOrders(user.id);

  return <OrdersClient initialOrders={orders as any} />;
}
