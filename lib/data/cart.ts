import { db } from "@/lib/db";
import { cartItems, products, categories } from "@/lib/schema";
import { eq, and } from "drizzle-orm";

export async function getCartItems(userId: string) {
  const rows = await db.query.cartItems.findMany({
    where: eq(cartItems.userId, userId),
    with: {
      product: {
        with: { category: { columns: { slug: true } } },
      },
    },
    orderBy: (t, { asc }) => [asc(t.createdAt)],
  });

  // Deduplicate by product (shouldn't happen, but mirrors geyser safety logic)
  const seen = new Map<string, typeof rows[0]>();
  for (const r of rows) {
    if (!r.product) continue;
    if (!seen.has(r.productId)) {
      seen.set(r.productId, r);
    }
  }
  return Array.from(seen.values());
}

export async function addToCart(
  userId: string,
  productId: string,
  quantity: number,
) {
  const existing = await db.query.cartItems.findFirst({
    where: and(
      eq(cartItems.userId, userId),
      eq(cartItems.productId, productId),
    ),
  });

  if (existing) {
    await db
      .update(cartItems)
      .set({ quantity: existing.quantity + quantity })
      .where(eq(cartItems.id, existing.id));
  } else {
    await db.insert(cartItems).values({ userId, productId, quantity });
  }
}

export async function updateCartItemQuantity(
  userId: string,
  productId: string,
  quantity: number,
) {
  if (quantity < 1) {
    await db
      .delete(cartItems)
      .where(
        and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)),
      );
  } else {
    await db
      .update(cartItems)
      .set({ quantity })
      .where(
        and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)),
      );
  }
}

export async function removeFromCart(userId: string, productId: string) {
  await db
    .delete(cartItems)
    .where(
      and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)),
    );
}

export async function clearCart(userId: string) {
  await db.delete(cartItems).where(eq(cartItems.userId, userId));
}
