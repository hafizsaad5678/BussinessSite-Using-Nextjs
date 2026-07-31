"use server";

import { markMessageRead as _markMessageRead, saveReply as _saveReply } from "@/lib/data/messages";
import { requireAdminAction } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";

export async function markMessageRead(id: string, isRead: boolean): Promise<{ error?: string; success?: boolean }> {
  const authError = await requireAdminAction();
  if (authError) return authError;

  try {
    await _markMessageRead(id, isRead);
    revalidatePath("/admin/messages");
    revalidatePath("/admin");
    return { success: true };
  } catch (e) {
    return { error: "Failed to mark message" };
  }
}

export async function saveReply(id: string, reply: string): Promise<{ error?: string; success?: boolean }> {
  const authError = await requireAdminAction();
  if (authError) return authError;

  try {
    await _saveReply(id, reply);
    revalidatePath("/admin/messages");
    return { success: true };
  } catch (e) {
    return { error: "Failed to save reply" };
  }
}
