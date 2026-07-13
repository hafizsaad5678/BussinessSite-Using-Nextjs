import { db } from "@/lib/db";
import { contactMessages } from "@/lib/schema";
import { eq, desc, and, ne } from "drizzle-orm";

export async function getCustomerMessages() {
  return db.query.contactMessages.findMany({
    where: ne(contactMessages.messageType, "system_alert"),
    orderBy: [desc(contactMessages.createdAt)],
  });
}

export async function markMessageRead(id: string, isRead: boolean) {
  await db
    .update(contactMessages)
    .set({ isRead })
    .where(eq(contactMessages.id, id));
}

export async function saveReply(id: string, reply: string) {
  const existing = await db.query.contactMessages.findFirst({
    where: eq(contactMessages.id, id),
  });
  if (!existing) return;

  type ReplyEntry = { text: string; date: string };
  let replies: ReplyEntry[] = [];
  try {
    replies = existing.adminReply ? JSON.parse(existing.adminReply) : [];
  } catch {
    replies = existing.adminReply
      ? [{ text: existing.adminReply, date: new Date().toISOString() }]
      : [];
  }
  replies.push({ text: reply, date: new Date().toISOString() });

  await db
    .update(contactMessages)
    .set({
      isRead: true,
      adminReply: JSON.stringify(replies),
      repliedAt: new Date(),
    })
    .where(eq(contactMessages.id, id));
}

export async function createContactMessage(data: {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}) {
  await db.insert(contactMessages).values({ ...data, messageType: "customer" });
}

export async function getUnreadCount() {
  const msgs = await db.query.contactMessages.findMany({
    where: and(
      eq(contactMessages.isRead, false),
      ne(contactMessages.messageType, "system_alert"),
    ),
    columns: { id: true },
  });
  return msgs.length;
}
