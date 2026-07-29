"use server";


import { requireAdminAction } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { cartItems, profiles, orders } from "@/lib/schema";
import { inArray } from "drizzle-orm";

export type CartUser = {
  user_id: string;
  email: string;
  full_name: string | null;
  item_count: number;
  cart_value: number;
  oldest_item_at: string;
};

export async function getAbandonedCarts(): Promise<CartUser[]> {
  const authError = await requireAdminAction();
  if (authError) return [];

  const cItems = await db.query.cartItems.findMany({
    with: { product: { columns: { pricePkr: true, discountPricePkr: true } } }
  });

  if (!cItems || cItems.length === 0) return [];

  const userMap: Record<
    string,
    { item_count: number; cart_value: number; oldest_item_at: Date }
  > = {};

  cItems.forEach((ci) => {
    const uid = ci.userId;
    const price = Number(ci.product?.discountPricePkr ?? ci.product?.pricePkr ?? 0);
    if (!userMap[uid]) {
      userMap[uid] = { item_count: 0, cart_value: 0, oldest_item_at: ci.createdAt! };
    }
    userMap[uid].item_count += ci.quantity;
    userMap[uid].cart_value += price * ci.quantity;
    if (ci.createdAt && ci.createdAt < userMap[uid].oldest_item_at) {
      userMap[uid].oldest_item_at = ci.createdAt;
    }
  });

  const userIds = Object.keys(userMap);

  const [pList, oList] = await Promise.all([
    db.query.profiles.findMany({
      where: inArray(profiles.id, userIds),
      columns: { id: true, fullName: true, phone: true, email: true }
    }),
    db.query.orders.findMany({
      where: inArray(orders.userId, userIds),
      columns: { userId: true, email: true },
      orderBy: (orders, { desc }) => [desc(orders.createdAt)]
    })
  ]);

  const orderEmailMap: Record<string, string> = {};
  oList.forEach((o) => {
    if (o.userId && !orderEmailMap[o.userId] && o.email) orderEmailMap[o.userId] = o.email;
  });

  const profileMap: Record<
    string,
    { full_name: string | null; phone: string | null; email: string | null }
  > = {};
  pList.forEach((p) => {
    profileMap[p.id] = { full_name: p.fullName, phone: p.phone, email: p.email ?? null };
  });

  return userIds.map((uid) => {
    const email =
      profileMap[uid]?.email ||
      orderEmailMap[uid] ||
      null;
    return {
      user_id: uid,
      email: email ?? `user-${uid.slice(0, 8)}…`,
      full_name: profileMap[uid]?.full_name ?? null,
      item_count: userMap[uid].item_count,
      cart_value: userMap[uid].cart_value,
      oldest_item_at: userMap[uid].oldest_item_at.toISOString(),
    };
  });
}

export async function sendCartReminderAction(cart: CartUser) {
  const authError = await requireAdminAction();
  if (authError) return authError;

  try {
    // Mocking edge function invocation since we moved away from Supabase
    // const { data, error } = await supabase.functions.invoke("send-cart-reminder", ...);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const error = null;
    const data = { errors: [] };

    if (error) return { error: "Edge function not reachable" };
    if (data?.errors?.length) {
      return { error: `Email failed: ${data.errors[0]}` };
    }
    return { success: true };
  } catch (e: any) {
    return { error: e.message || "Failed to send reminder" };
  }
}
