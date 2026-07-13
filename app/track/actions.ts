"use server";

import { getOrderByNumberAndEmail } from "@/lib/data/orders";

export async function trackOrderAction(orderNumber: string, email: string) {
  if (!orderNumber || !email) return { error: "Please enter both Order Number and Email" };
  
  try {
    const order = await getOrderByNumberAndEmail(orderNumber, email);
    if (!order) return { error: "Order not found. Please check your details." };
    return { success: true, order };
  } catch (e) {
    return { error: "An error occurred while tracking the order." };
  }
}
