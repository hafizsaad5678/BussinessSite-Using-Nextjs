"use server";

import { getUser } from "@/lib/auth/session";
import {
  addToCart as dbAddToCart,
  updateCartItemQuantity,
  removeFromCart as dbRemove,
} from "@/lib/data/cart";
import { applyCoupon } from "@/lib/data/orders";
import { revalidatePath } from "next/cache";

export async function addToCart(
  productId: string,
  quantity: number,
): Promise<{ error?: string } | void> {
  const user = await getUser();
  if (!user) return { error: "unauthenticated" };

  try {
    await dbAddToCart(user.id, productId, quantity);
    revalidatePath("/cart");
  } catch {
    return { error: "Could not add to cart" };
  }
}

export async function updateCartQuantity(
  productId: string,
  quantity: number,
): Promise<{ error?: string } | void> {
  const user = await getUser();
  if (!user) return { error: "unauthenticated" };
  try {
    await updateCartItemQuantity(user.id, productId, quantity);
    revalidatePath("/cart");
  } catch {
    return { error: "Could not update quantity" };
  }
}

export async function removeFromCart(
  productId: string,
): Promise<{ error?: string } | void> {
  const user = await getUser();
  if (!user) return { error: "unauthenticated" };
  try {
    await dbRemove(user.id, productId);
    revalidatePath("/cart");
  } catch {
    return { error: "Could not remove item" };
  }
}

export async function validateCoupon(code: string, subtotal: number) {
  return applyCoupon(code, subtotal);
}

export async function addToWishlist(
  productId: string,
): Promise<{ error?: string } | void> {
  const user = await getUser();
  if (!user) return { error: "unauthenticated" };

  try {
    const { addToWishlist: dbAdd } = await import("@/lib/data/wishlist");
    await dbAdd(user.id, productId);
    revalidatePath("/account/wishlist");
  } catch (err: any) {
    if (err?.message?.includes("duplicate")) return { error: "Already in wishlist" };
    return { error: "Could not save to wishlist" };
  }
}
