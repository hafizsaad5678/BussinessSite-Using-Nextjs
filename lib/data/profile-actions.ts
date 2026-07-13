"use server";

import { getUser } from "@/lib/auth/session";
import { upsertProfile } from "./profile";
import { revalidatePath } from "next/cache";

export async function updateProfileAction(
  fullName: string,
  phone: string,
): Promise<{ error?: string; success?: boolean }> {
  const user = await getUser();
  if (!user) {
    return { error: "Session expired. Please sign in again." };
  }

  // Validate phone
  const cleanPhone = phone.replace(/\D/g, "");
  if (cleanPhone && cleanPhone.length < 9) {
    return { error: "Phone number must be at least 9 digits" };
  }

  try {
    await upsertProfile(user.id, {
      fullName: fullName.trim() || null,
      phone: cleanPhone || null,
    });
    
    revalidatePath("/account");
    return { success: true };
  } catch (err: any) {
    console.error("Update profile error:", err);
    return { error: "Could not save profile" };
  }
}

import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, hashPassword } from "@/lib/auth/password";

export async function changePasswordAction(
  oldPass: string,
  newPass: string
): Promise<{ error?: string; success?: boolean }> {
  const user = await getUser();
  if (!user) return { error: "Not signed in" };

  const dbUser = await db.query.users.findFirst({
    where: eq(users.id, user.id),
  });

  if (!dbUser) return { error: "User not found" };

  const valid = await verifyPassword(oldPass, dbUser.passwordHash);
  if (!valid) return { error: "Incorrect current password" };

  if (newPass.length < 8) return { error: "New password must be at least 8 characters" };

  const newHash = await hashPassword(newPass);
  await db.update(users).set({ passwordHash: newHash }).where(eq(users.id, user.id));

  return { success: true };
}
