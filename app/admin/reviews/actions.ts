"use server";

import { toggleReviewApproval, deleteReview } from "@/lib/data/reviews";
import { requireAdminAction } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";

export async function toggleReviewApprovalAction(id: string, current: boolean): Promise<{ error?: string; success?: boolean }> {
  const authError = await requireAdminAction();
  if (authError) return authError;

  try {
    await toggleReviewApproval(id, current);
    revalidatePath("/admin/reviews");
    revalidatePath("/");
    return { success: true };
  } catch (e) {
    return { error: "Failed to update review" };
  }
}

export async function deleteReviewAction(id: string): Promise<{ error?: string; success?: boolean }> {
  const authError = await requireAdminAction();
  if (authError) return authError;

  try {
    await deleteReview(id);
    revalidatePath("/admin/reviews");
    revalidatePath("/");
    return { success: true };
  } catch (e) {
    return { error: "Failed to delete review" };
  }
}
