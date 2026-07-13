import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { orders } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";

// Returns the 10 most recent orders for the signed-in user (id, orderNumber, status only)
export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json([], { status: 200 });

  const rows = await db
    .select({
      id: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
    })
    .from(orders)
    .where(eq(orders.userId, user.id))
    .orderBy(desc(orders.createdAt))
    .limit(10);

  return NextResponse.json(rows);
}
