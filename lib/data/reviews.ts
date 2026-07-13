import { db } from "@/lib/db";
import { reviews } from "@/lib/schema";
import { eq, and, desc } from "drizzle-orm";
import { unstable_cache } from "next/cache";

export const getApprovedReviews = unstable_cache(
  async () => {
    return db.query.reviews.findMany({
      where: eq(reviews.isApproved, true),
      orderBy: [desc(reviews.createdAt)],
      limit: 6,
    });
  },
  ["approved_reviews"],
  { revalidate: 300 },
);

export async function getAllReviewsAdmin() {
  return db.query.reviews.findMany({
    orderBy: [desc(reviews.createdAt)],
  });
}

export async function createReview(data: {
  productId: string;
  userId: string;
  rating: number;
  title?: string;
  body: string;
}) {
  await db.insert(reviews).values({
    ...data,
    isApproved: false,
  });
}

export async function toggleReviewApproval(id: string, current: boolean) {
  await db
    .update(reviews)
    .set({ isApproved: !current })
    .where(eq(reviews.id, id));
}

export async function deleteReview(id: string) {
  await db.delete(reviews).where(eq(reviews.id, id));
}
