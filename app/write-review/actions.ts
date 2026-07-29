"use server";

import { createReview } from "@/lib/data/reviews";
import { getUser } from "@/lib/auth/session";

export async function submitReviewAction(data: {
  productId: string;
  rating: number;
  title: string;
  body: string;
}) {
  const user = await getUser();
  if (!user) {
    return { error: "Please sign in to write a review." };
  }

  if (!data.productId || !data.rating) {
    return { error: "Please provide a product and rating." };
  }
  if (data.rating < 1 || data.rating > 5) {
    return { error: "Rating must be between 1 and 5." };
  }

  try {
    await createReview({
      ...data,
      userId: user.id,
    });
    return { success: true };
  } catch (e) {
    console.error(e);
    return { error: "Failed to submit review." };
  }
}
