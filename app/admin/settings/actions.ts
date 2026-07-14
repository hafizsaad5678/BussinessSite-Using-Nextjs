"use server";

import { db } from "@/lib/db";
import { siteSettings } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getUser } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";

type UpdateSettingsInput = {
  companyName: string;
  phone: string;
  tagline: string;
  whatsapp: string;
  email: string;
  address: string;
  bankName?: string | null;
  bankAccountName?: string | null;
  bankAccountNumber?: string | null;
  bankIban?: string | null;
  bankBranch?: string | null;
  easypaisaNumber?: string | null;
  jazzcashNumber?: string | null;
};

export async function updateSiteSettingsAction(input: UpdateSettingsInput) {
  const user = await getUser();
  if (user?.role !== "admin") return { error: "Unauthorized" };

  try {
    await db.update(siteSettings).set(input).where(eq(siteSettings.id, 1));
    revalidatePath("/admin/settings");
    revalidatePath("/");
    return { success: true };
  } catch (e) {
    return { error: "Failed to update settings" };
  }
}
