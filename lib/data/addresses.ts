import { db } from "@/lib/db";
import { addresses } from "@/lib/schema";
import { eq, and, desc } from "drizzle-orm";

export async function getUserAddresses(userId: string) {
  return db.query.addresses.findMany({
    where: eq(addresses.userId, userId),
    orderBy: (t, { desc }) => [desc(t.createdAt)],
  });
}

export async function createAddress(
  userId: string,
  data: {
    label?: string;
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    province: string;
    postalCode?: string;
    country?: string;
    isDefault?: boolean;
  },
) {
  await db.insert(addresses).values({ userId, ...data });
}

export async function updateAddress(
  id: string,
  data: Partial<{
    label: string;
    fullName: string;
    phone: string;
    line1: string;
    line2: string;
    city: string;
    province: string;
    postalCode: string;
  }>,
) {
  await db.update(addresses).set(data).where(eq(addresses.id, id));
}

export async function deleteAddress(id: string) {
  await db.delete(addresses).where(eq(addresses.id, id));
}
