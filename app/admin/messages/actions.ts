"use server";

import { markMessageRead as _markMessageRead, saveReply as _saveReply } from "@/lib/data/messages";
import { getUser } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";

export async function markMessageRead(id: string, isRead: boolean) {
  const user = await getUser();
  if (user?.role !== "admin") return { error: "Unauthorized" };

  try {
    await _markMessageRead(id, isRead);
    revalidatePath("/admin/messages");
    revalidatePath("/admin");
    return { success: true };
  } catch (e) {
    return { error: "Failed to mark message" };
  }
}

export async function saveReply(id: string, reply: string) {
  const user = await getUser();
  if (user?.role !== "admin") return { error: "Unauthorized" };

  try {
    await _saveReply(id, reply);
    revalidatePath("/admin/messages");
    return { success: true };
  } catch (e) {
    return { error: "Failed to save reply" };
  }
}
