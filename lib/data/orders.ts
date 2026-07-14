import { db } from "@/lib/db";
import { orders, orderItems, products, coupons } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import { formatPKR } from "@/lib/format";

// ─── Order number generator ───────────────────────────────────────────────────

export function generateOrderNumber(): string {
  const date = new Date();
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `AB-${yy}${mm}${dd}-${rand}`;
}

// ─── Get user orders ──────────────────────────────────────────────────────────

export async function getUserOrders(userId: string) {
  return db.query.orders.findMany({
    where: eq(orders.userId, userId),
    orderBy: [desc(orders.createdAt)],
  });
}

export async function getOrderById(orderId: string, userId?: string) {
  const order = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
    with: { items: true },
  });
  if (!order) return null;
  if (userId && order.userId !== userId) return null;
  return order;
}

export async function getOrderByNumberAndEmail(orderNumber: string, email: string) {
  const order = await db.query.orders.findFirst({
    where: (orders, { and, eq, ilike }) => and(
      eq(orders.orderNumber, orderNumber.trim().toUpperCase()),
      ilike(orders.email, email.trim())
    ),
    with: { items: true },
  });
  return order;
}

export async function getOrderItems(orderId: string) {
  return db.query.orderItems.findMany({
    where: eq(orderItems.orderId, orderId),
  });
}

// ─── Admin: get all orders ────────────────────────────────────────────────────

export async function getAllOrders() {
  return db.query.orders.findMany({
    orderBy: [desc(orders.createdAt)],
  });
}

export async function updateOrderStatus(
  orderId: string,
  status: string,
) {
  const updateData: any = { status: status as any, updatedAt: new Date() };
  
  if (status === "payment_verified" || status === "paid") {
    updateData.paymentStatus = "succeeded";
  }

  await db
    .update(orders)
    .set(updateData)
    .where(eq(orders.id, orderId));
}

export async function updateOrderTracking(
  orderId: string,
  courierName: string | null,
  trackingNumber: string | null,
) {
  await db
    .update(orders)
    .set({ courierName, trackingNumber, updatedAt: new Date() })
    .where(eq(orders.id, orderId));
}

// ─── Coupon validation ────────────────────────────────────────────────────────

type CouponResult =
  | { ok: true; discount: number; message: string; couponId: string }
  | { ok: false; message: string };

export async function applyCoupon(
  code: string,
  subtotal: number,
): Promise<CouponResult> {
  if (!code.trim()) return { ok: false, message: "Please enter a coupon code" };

  const coupon = await db.query.coupons.findFirst({
    where: (c, { and, eq }) =>
      and(
        eq(c.code, code.trim().toUpperCase()),
        eq(c.isActive, true),
      ),
  });

  if (!coupon) return { ok: false, message: "Invalid or inactive coupon code" };

  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    return { ok: false, message: "This coupon has expired" };
  }

  if (coupon.usageLimit != null && coupon.timesUsed >= coupon.usageLimit) {
    return { ok: false, message: "This coupon has reached its usage limit" };
  }

  if (subtotal < Number(coupon.minOrderPkr ?? 0)) {
    return {
      ok: false,
      message: `Minimum order for this coupon is ${formatPKR(coupon.minOrderPkr)}`,
    };
  }

  const discount = coupon.discountPercent
    ? subtotal * (coupon.discountPercent / 100)
    : Number(coupon.discountAmountPkr ?? 0);

  return {
    ok: true,
    discount,
    message: `Coupon applied: -${formatPKR(discount)}`,
    couponId: coupon.id,
  };
}

export async function incrementCouponUsage(code: string): Promise<void> {
  if (!code.trim()) return;
  const coupon = await db.query.coupons.findFirst({
    where: (c, { eq }) => eq(c.code, code.trim().toUpperCase()),
  });
  if (!coupon) return;
  await db
    .update(coupons)
    .set({ timesUsed: coupon.timesUsed + 1 })
    .where(eq(coupons.id, coupon.id));
}
