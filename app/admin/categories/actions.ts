"use server";

import { db } from "@/lib/db";
import { categories } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { getUser } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";

export async function toggleCategoryActive(id: string, isActive: boolean) {
  const user = await getUser();
  if (user?.role !== "admin") return { error: "Unauthorized" };

  try {
    await db.update(categories).set({ isActive }).where(eq(categories.id, id));
    revalidatePath("/admin/categories");
    revalidatePath("/");
    return { success: true };
  } catch (e) {
    return { error: "Failed to update category" };
  }
}

export async function deleteCategoryAction(id: string) {
  const user = await getUser();
  if (user?.role !== "admin") return { error: "Unauthorized" };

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

export async function saveCategoryAction(input: SaveCategoryInput) {
  const user = await getUser();
  if (user?.role !== "admin") return { error: "Unauthorized" };

  try {
    if (input.id) {
      await db
        .update(categories)
        .set({
          name: input.name,
          slug: input.slug,
          description: input.description,
          sortOrder: input.sortOrder,
          isActive: input.isActive,
          imageUrl: input.imageUrl,
        })
        .where(eq(categories.id, input.id));
    } else {
      await db.insert(categories).values({
        name: input.name,
        slug: input.slug,
        description: input.description,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
        imageUrl: input.imageUrl,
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
