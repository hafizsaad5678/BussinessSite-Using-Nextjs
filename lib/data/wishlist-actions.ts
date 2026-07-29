"use server";

import { getUser } from "@/lib/auth/session";
import { removeFromWishlist } from "./wishlist";
import { revalidatePath } from "next/cache";

export async function removeFromWishlistAction(id: string): Promise<{ error?: string; success?: boolean }> {
  const user = await getUser();
  if (!user) return { error: "Not signed in" };

  try {
    await removeFromWishlist(id, user.id);
    revalidatePath("/account/wishlist");
    return { success: true };
  } catch (err: any) {
    console.error(err);
    return { error: "Failed to remove item" };
  }
}
