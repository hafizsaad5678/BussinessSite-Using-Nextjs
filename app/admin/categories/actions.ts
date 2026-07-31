"use server";

import { db } from "@/lib/db";
import { categories } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { requireAdminAction } from "@/lib/auth/session";
import { saveCategorySchema } from "@/lib/validation/admin";
import { revalidatePath } from "next/cache";

export async function toggleCategoryActive(
  id: string,
  isActive: boolean,
): Promise<{ error?: string; success?: boolean }> {
  const authError = await requireAdminAction();
  if (authError) return authError;

  try {
    await db.update(categories).set({ isActive }).where(eq(categories.id, id));
    revalidatePath("/admin/categories");
    revalidatePath("/");
    return { success: true };
  } catch (e) {
    return { error: "Failed to update category" };
  }
}

export async function deleteCategoryAction(id: string): Promise<{ error?: string; success?: boolean }> {
  const authError = await requireAdminAction();
  if (authError) return authError;

  try {
    await db.delete(categories).where(eq(categories.id, id));
    revalidatePath("/admin/categories");
    revalidatePath("/");
    return { success: true };
  } catch (e) {
    return { error: "Failed to delete category" };
  }
}

type SaveCategoryInput = {
  id?: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  imageUrl?: string | null;
};

export async function saveCategoryAction(input: SaveCategoryInput): Promise<{ error?: string; success?: boolean }> {
  const authError = await requireAdminAction();
  if (authError) return authError;

  const parsed = saveCategorySchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid category data" };
  }
  const data = parsed.data;

  try {
    if (data.id) {
      await db
        .update(categories)
        .set({
          name: data.name,
          slug: data.slug,
          description: data.description,
          sortOrder: data.sortOrder,
          isActive: data.isActive,
          imageUrl: data.imageUrl,
        })
        .where(eq(categories.id, data.id));
    } else {
      await db.insert(categories).values({
        name: data.name,
        slug: data.slug,
        description: data.description,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
        imageUrl: data.imageUrl,
      });
    }
    revalidatePath("/admin/categories");
    revalidatePath("/");
    return { success: true };
  } catch (err: any) {
    if (err.message?.includes("unique")) {
      return { error: "A category with this slug already exists." };
    }
    return { error: "Could not save category" };
  }
}
