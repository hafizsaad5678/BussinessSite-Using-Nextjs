"use server";

import { getOrderByNumberAndEmail } from "@/lib/data/orders";
import { rateLimitAction } from "@/lib/rate-limit";

export async function trackOrderAction(
  orderNumber: string,
  email: string,
): Promise<{ error?: string; success?: boolean; order?: Awaited<ReturnType<typeof getOrderByNumberAndEmail>> }> {
  const limited = await rateLimitAction("track-order", { limit: 15, windowMs: 60_000 });
  if (limited) return limited;

  if (!orderNumber || !email) return { error: "Please enter both Order Number and Email" };

  try {
    const order = await getOrderByNumberAndEmail(orderNumber, email);
    if (!order) return { error: "Order not found. Please check your details." };
    return { success: true, order };
  } catch (e) {
    return { error: "An error occurred while tracking the order." };
  }
}
