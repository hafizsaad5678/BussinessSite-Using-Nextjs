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

  if (!data.productId || !data.rating) {
    return { error: "Please provide a product and rating." };
  }

  try {
    await createReview({
      ...data,
      userId: user?.id as any, // Schema allows null if anonymous
    });
    return { success: true };
  } catch (e) {
    console.error(e);
    return { error: "Failed to submit review." };
  }
}
