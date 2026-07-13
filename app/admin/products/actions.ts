"use server";

import { db } from "@/lib/db";
import { products } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getUser } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";

export async function toggleProductField(id: string, field: "isActive" | "isFeatured", value: boolean) {
  const user = await getUser();
  if (user?.role !== "admin") return { error: "Unauthorized" };

  try {
    await db.update(products).set({ [field]: value }).where(eq(products.id, id));
    revalidatePath("/admin/products");
    revalidatePath("/");
    return { success: true };
  } catch (e) {
    return { error: "Failed to update product" };
  }
}

export async function updateProductStock(id: string, stock: number) {
  const user = await getUser();
  if (user?.role !== "admin") return { error: "Unauthorized" };

  try {
    await db.update(products).set({ stock }).where(eq(products.id, id));
    revalidatePath("/admin/products");
    revalidatePath("/admin/inventory");
    return { success: true };
  } catch (e) {
    return { error: "Failed to update stock" };
  }
}

export async function deleteProductAction(id: string) {
  const user = await getUser();
  if (user?.role !== "admin") return { error: "Unauthorized" };

  try {
    await db.delete(products).where(eq(products.id, id));
    revalidatePath("/admin/products");
    revalidatePath("/");
    return { success: true };
  } catch (e) {
    return { error: "Failed to delete product" };
  }
}
