"use server";

import { getUser } from "@/lib/auth/session";
import { createReview } from "./reviews";
import { revalidatePath } from "next/cache";

export async function submitReview(
  productId: string,
  rating: number,
  title: string,
  body: string
) {
  const user = await getUser();
  if (!user) return { error: "Please sign in to leave a review" };

  try {
    await createReview({
      productId,
      userId: user.id,
      rating,
      title: title || undefined,
      body,
    });
    // Trigger a revalidation of all product pages or just clear the router cache
    revalidatePath("/product/[slug]", "page");
    return { success: true };
  } catch (err: any) {
    if (err.message?.includes("duplicate")) {
      return { error: "You've already reviewed this product" };
    }
    return { error: "Could not submit review" };
  }
}
