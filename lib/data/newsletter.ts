import { db } from "@/lib/db";
import { newsletterSubscribers } from "@/lib/schema";

export async function subscribeNewsletter(email: string) {
  try {
    await db
      .insert(newsletterSubscribers)
      .values({ email: email.trim().toLowerCase() })
      .onConflictDoNothing();
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
