import { notFound } from "next/navigation";
import { getUser } from "@/lib/auth/session";
import { getOrderById, getOrderItems } from "@/lib/data/orders";
import { InvoiceClient } from "./InvoiceClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Invoice — Asif Brothers",
  robots: { index: false },
};

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getUser();
  const order = await getOrderById(id, user?.id ?? "");
  if (!order) notFound();

  const items = await getOrderItems(id);

  return <InvoiceClient order={order as any} items={items as any} />;
}
