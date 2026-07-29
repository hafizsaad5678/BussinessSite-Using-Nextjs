import { db } from "@/lib/db";
import { wishlistItems } from "@/lib/schema";
import { eq, and } from "drizzle-orm";

export async function getWishlist(userId: string) {
  return db.query.wishlistItems.findMany({
    where: eq(wishlistItems.userId, userId),
    with: {
      product: {
        with: { category: { columns: { slug: true } } },
      },
    },
  });
}

export async function addToWishlist(userId: string, productId: string) {
  const existing = await db.query.wishlistItems.findFirst({
    where: and(
      eq(wishlistItems.userId, userId),
      eq(wishlistItems.productId, productId),
    ),
  });
  if (existing) return { duplicate: true };
  await db.insert(wishlistItems).values({ userId, productId });
  return { duplicate: false };
}

export async function removeFromWishlist(id: string, userId: string) {
  const result = await db
    .delete(wishlistItems)
    .where(and(eq(wishlistItems.id, id), eq(wishlistItems.userId, userId)))
    .returning({ id: wishlistItems.id });
  if (result.length === 0) {
    throw new Error("Wishlist item not found");
  }
}
