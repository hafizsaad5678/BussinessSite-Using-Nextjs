"use server";

import { db } from "@/lib/db";
import { contactMessages, products } from "@/lib/schema";
import { eq, and, ne, lt, desc, asc } from "drizzle-orm";
import { requireAdminAction } from "@/lib/auth/session";

export async function getAdminNotifications() {
  const authError = await requireAdminAction();
  if (authError) return { unread: [], lowStock: [] };

  const unread = await db.query.contactMessages.findMany({
    where: and(
      eq(contactMessages.isRead, false),
      ne(contactMessages.messageType, "system_alert")
    ),
    orderBy: [desc(contactMessages.createdAt)],
    limit: 8,
    columns: { id: true, name: true, email: true, subject: true, message: true, createdAt: true },
  });

  const lowStock = await db.query.products.findMany({
    where: and(eq(products.isActive, true), lt(products.stock, 5)),
    orderBy: [asc(products.stock)],
    limit: 8,
    columns: { id: true, name: true, stock: true },
  });

  return { unread, lowStock };
}
