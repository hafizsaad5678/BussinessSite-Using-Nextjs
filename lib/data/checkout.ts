"use server";

import { getUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import {
  orders,
  orderItems,
  products,
  cartItems,
  addresses as addressesTable,
  coupons,
} from "@/lib/schema";
import { eq, and, sql } from "drizzle-orm";
import { generateOrderNumber } from "@/lib/data/orders";
import { calcShipping, resolveZone } from "@/lib/shipping";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export type AddressFields = {
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  province: string;
  postal_code: string;
  country: string;
};

export type PaymentMethod = "cod" | "bank" | "easypaisa" | "jazzcash";

type PlaceOrderInput = {
  addressId?: string;        // existing saved address id
  newAddress?: AddressFields; // or a new address
  paymentMethod: PaymentMethod;
  couponCode: string;
  notes: string;
  email: string;
};

export async function placeOrder(
  input: PlaceOrderInput,
): Promise<{ error?: string; orderId?: string }> {
  const user = await getUser();
  if (!user) return { error: "Not signed in" };

  // ── 1. Load cart items ───────────────────────────────────────────────────────
  const cartRows = await db.query.cartItems.findMany({
    where: eq(cartItems.userId, user.id),
    with: {
      product: { columns: { id: true, name: true, sku: true, pricePkr: true, discountPricePkr: true, stock: true, shippingZones: true } },
    },
  });

  if (cartRows.length === 0) return { error: "Cart is empty" };

  // ── 2. Resolve shipping address ──────────────────────────────────────────────
  let shippingAddr: AddressFields;

  if (input.addressId) {
    const saved = await db.query.addresses.findFirst({
      where: and(
        eq(addressesTable.id, input.addressId),
        eq(addressesTable.userId, user.id),
      ),
    });
    if (!saved) return { error: "Invalid address" };
    shippingAddr = {
      full_name: saved.fullName,
      phone: saved.phone,
      line1: saved.line1,
      line2: saved.line2 ?? "",
      city: saved.city,
      province: saved.province,
      postal_code: saved.postalCode ?? "",
      country: saved.country,
    };
  } else if (input.newAddress) {
    const a = input.newAddress;
    if (!a.full_name || !a.phone || !a.line1 || !a.city || !a.province) {
      return { error: "Please fill in all required shipping address fields" };
    }
    const phoneDigits = a.phone.replace(/\D/g, "");
    if (phoneDigits.length < 9 || phoneDigits.length > 11) {
      return { error: "Phone number must be 9–11 digits" };
    }
    shippingAddr = a;

    // Save new address for future orders
    const existingAddrs = await db.query.addresses.findMany({
      where: eq(addressesTable.userId, user.id),
    });
    await db.insert(addressesTable).values({
      userId: user.id,
      fullName: a.full_name,
      phone: a.phone,
      line1: a.line1,
      line2: a.line2 || null,
      city: a.city,
      province: a.province,
      postalCode: a.postal_code || null,
      country: a.country || "Pakistan",
      isDefault: existingAddrs.length === 0,
    });
  } else {
    return { error: "Please provide a shipping address" };
  }

  // ── 3. Calculate totals server-side ──────────────────────────────────────────
  const subtotal = cartRows.reduce((s, row) => {
    const price = Number(row.product?.discountPricePkr ?? row.product?.pricePkr ?? 0);
    return s + price * row.quantity;
  }, 0);

  const shipping = calcShipping(
    subtotal,
    cartRows.map((r) => ({ quantity: r.quantity, product: { shippingZones: r.product?.shippingZones as any } })),
    shippingAddr.city,
    shippingAddr.province,
    shippingAddr.country,
  );

  // ── 4. Validate coupon ────────────────────────────────────────────────────────
  let discount = 0;
  let couponId: string | null = null;
  if (input.couponCode) {
    const coupon = await db.query.coupons.findFirst({
      where: and(
        eq(coupons.code, input.couponCode.trim().toUpperCase()),
        eq(coupons.isActive, true),
      ),
    });
    if (coupon) {
      const expired = coupon.expiresAt && new Date(coupon.expiresAt) < new Date();
      const maxedOut = coupon.usageLimit != null && coupon.timesUsed >= coupon.usageLimit;
      const meetsMin = subtotal >= Number(coupon.minOrderPkr ?? 0);
      if (!expired && !maxedOut && meetsMin) {
        discount = coupon.discountPercent
          ? subtotal * (coupon.discountPercent / 100)
          : Number(coupon.discountAmountPkr ?? 0);
        couponId = coupon.id;
      }
    }
  }

  const total = Math.max(0, subtotal - discount + shipping);

  // ── 5. Validate email ─────────────────────────────────────────────────────────
  const email = input.email || user.email;
  if (!email.includes("@")) return { error: "Invalid email address" };

  // ── 6. Create order in a transaction ─────────────────────────────────────────
  try {
    const orderId = await db.transaction(async (tx) => {
      // Insert order
      const [order] = await tx
        .insert(orders)
        .values({
          userId: user.id,
          email,
          orderNumber: generateOrderNumber(),
          subtotalPkr: String(subtotal),
          discountPkr: String(discount),
          shippingPkr: String(shipping),
          totalPkr: String(total),
          couponCode: discount > 0 ? input.couponCode.trim().toUpperCase() : null,
          shippingAddress: shippingAddr,
          notes: `[Payment: ${input.paymentMethod.toUpperCase()}]${input.notes ? " " + input.notes : ""}`,
          status: "pending",
          paymentStatus: "pending",
        })
        .returning({ id: orders.id });

      // Insert order items
      await tx.insert(orderItems).values(
        cartRows.map((row) => {
          const unit = Number(row.product?.discountPricePkr ?? row.product?.pricePkr ?? 0);
          return {
            orderId: order.id,
            productId: row.productId,
            productName: row.product?.name ?? "",
            productSku: row.product?.sku ?? null,
            quantity: row.quantity,
            unitPricePkr: String(unit),
            subtotalPkr: String(unit * row.quantity),
          };
        }),
      );

      // Decrement stock atomically per product
      for (const row of cartRows) {
        await tx
          .update(products)
          .set({ stock: sql`${products.stock} - ${row.quantity}` })
          .where(
            and(
              eq(products.id, row.productId),
              sql`${products.stock} >= ${row.quantity}`,
            ),
          );
      }

      // Increment coupon usage
      if (couponId) {
        await tx
          .update(coupons)
          .set({ timesUsed: sql`${coupons.timesUsed} + 1` })
          .where(eq(coupons.id, couponId));
      }

      // Clear cart
      await tx.delete(cartItems).where(eq(cartItems.userId, user.id));

      return order.id;
    });

    revalidatePath("/cart");
    revalidatePath("/account/orders");
    return { orderId };
  } catch (err: any) {
    console.error("placeOrder error:", err);
    return { error: err?.message ?? "Could not place order" };
  }
}

export async function getCheckoutData() {
  const user = await getUser();
  if (!user) return null;

  const [cartRows, savedAddresses] = await Promise.all([
    db.query.cartItems.findMany({
      where: eq(cartItems.userId, user.id),
      with: {
        product: {
          columns: { id: true, name: true, sku: true, pricePkr: true, discountPricePkr: true, stock: true, shippingZones: true },
        },
      },
      orderBy: (t, { asc }) => [asc(t.createdAt)],
    }),
    db.query.addresses.findMany({
      where: eq(addressesTable.userId, user.id),
      orderBy: (t, { desc }) => [desc(t.isDefault)],
    }),
  ]);

  return { cartRows, savedAddresses, email: user.email };
}
