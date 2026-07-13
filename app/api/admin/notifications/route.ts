import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { contactMessages, products } from "@/lib/schema";
import { eq, lt, and } from "drizzle-orm";

export async function GET() {
  const user = await getUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json([], { status: 200 });
  }

  const [msgs, stock] = await Promise.all([
    db
      .select({ id: contactMessages.id, name: contactMessages.name, email: contactMessages.email, subject: contactMessages.subject, message: contactMessages.message, created_at: contactMessages.createdAt })
      .from(contactMessages)
      .where(eq(contactMessages.isRead, false))
      .orderBy(contactMessages.createdAt)
      .limit(8),
    db
      .select({ id: products.id, name: products.name, stock: products.stock })
      .from(products)
      .where(and(eq(products.isActive, true), lt(products.stock, 5)))
      .orderBy(products.stock)
      .limit(8),
  ]);

  const notifications = [
    ...stock.map((p) => ({ type: "stock" as const, ...p })),
    ...msgs.map((m) => ({ type: "message" as const, ...m, created_at: m.created_at?.toISOString() ?? "" })),
  ];

  return NextResponse.json(notifications);
}
