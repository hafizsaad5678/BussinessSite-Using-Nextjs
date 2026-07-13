"use server";

import { toggleReviewApproval, deleteReview } from "@/lib/data/reviews";
import { getUser } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";

export async function toggleReviewApprovalAction(id: string, current: boolean) {
  const user = await getUser();
  if (user?.role !== "admin") return { error: "Unauthorized" };

  try {
    await toggleReviewApproval(id, current);
    revalidatePath("/admin/reviews");
    revalidatePath("/");
    return { success: true };
  } catch (e) {
    return { error: "Failed to update review" };
  }
}

export async function deleteReviewAction(id: string) {
  const user = await getUser();
  if (user?.role !== "admin") return { error: "Unauthorized" };

  try {
    await deleteReview(id);
    revalidatePath("/admin/reviews");
    revalidatePath("/");
    return { success: true };
  } catch (e) {
    return { error: "Failed to delete review" };
  }
}
