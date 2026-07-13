import { db } from "@/lib/db";
import { profiles, users } from "@/lib/schema";
import { eq } from "drizzle-orm";

export async function getProfile(userId: string) {
  return db.query.profiles.findFirst({
    where: eq(profiles.id, userId),
  });
}

export async function upsertProfile(
  userId: string,
  data: { fullName?: string | null; phone?: string | null },
) {
  await db
    .insert(profiles)
    .values({ id: userId, ...data })
    .onConflictDoUpdate({ target: profiles.id, set: data });
}
