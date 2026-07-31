"use server";

import { db } from "@/lib/db";
import { siteSettings } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { requireAdminAction } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";
import { siteSettingsSchema } from "@/lib/validation/admin";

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
  mapUrl?: string | null;
};

export async function updateSiteSettingsAction(input: UpdateSettingsInput): Promise<{ error?: string; success?: boolean }> {
  const authError = await requireAdminAction();
  if (authError) return authError;

  const parsed = siteSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid settings" };
  }

  try {
    const existing = await db.select().from(siteSettings).limit(1);
    if (existing.length === 0) {
      await db.insert(siteSettings).values(parsed.data);
    } else {
      await db.update(siteSettings).set(parsed.data).where(eq(siteSettings.id, existing[0].id));
    }
    revalidatePath("/admin/settings");
    revalidatePath("/");
    return { success: true };
  } catch (e) {
    return { error: "Failed to update settings" };
  }
}
