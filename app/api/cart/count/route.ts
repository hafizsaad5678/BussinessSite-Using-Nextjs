import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { cartItems } from "@/lib/schema";
import { eq, sum } from "drizzle-orm";

export async function GET() {
  const user = await getUser();
  if (!user) return NextResponse.json({ count: 0 });

  const result = await db
    .select({ total: sum(cartItems.quantity) })
    .from(cartItems)
    .where(eq(cartItems.userId, user.id));

  const count = Number(result[0]?.total ?? 0);
  return NextResponse.json({ count });
}
