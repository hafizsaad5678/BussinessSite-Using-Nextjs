"use server";

import { updateOrderStatus, updateOrderTracking } from "@/lib/data/orders";
import { requireAdminAction } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";

export async function updateOrderStatusAction(orderId: string, status: string): Promise<{ error?: string; success?: boolean }> {
  const authError = await requireAdminAction();
  if (authError) return authError;

  try {
    await updateOrderStatus(orderId, status);
    revalidatePath("/admin/orders");
    revalidatePath("/admin");
    return { success: true };
  } catch (e) {
    return { error: "Failed to update order status" };
  }
}

export async function updateOrderTrackingAction(
  orderId: string,
  courier: string | null,
  tracking: string | null,
): Promise<{ error?: string; success?: boolean }> {
  const authError = await requireAdminAction();
  if (authError) return authError;

  try {
    await updateOrderTracking(orderId, courier, tracking);
    revalidatePath("/admin/orders");
    return { success: true };
  } catch (e) {
    return { error: "Failed to update tracking info" };
  }
}
