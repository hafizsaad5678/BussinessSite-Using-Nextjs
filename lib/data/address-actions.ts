"use server";

import { getUser } from "@/lib/auth/session";
import { createAddress, updateAddress, deleteAddress } from "./addresses";
import { revalidatePath } from "next/cache";

export async function addAddressAction(data: any): Promise<{ error?: string; success?: boolean }> {
  const user = await getUser();
  if (!user) return { error: "Not signed in" };

  try {
    await createAddress(user.id, data);
    revalidatePath("/account/addresses");
    return { success: true };
  } catch (err: any) {
    console.error(err);
    return { error: "Failed to add address" };
  }
}

export async function updateAddressAction(id: string, data: any): Promise<{ error?: string; success?: boolean }> {
  const user = await getUser();
  if (!user) return { error: "Not signed in" };

  try {
    // Ideally we should verify the address belongs to user before updating
    await updateAddress(id, data);
    revalidatePath("/account/addresses");
    return { success: true };
  } catch (err: any) {
    console.error(err);
    return { error: "Failed to update address" };
  }
}

export async function deleteAddressAction(id: string): Promise<{ error?: string; success?: boolean }> {
  const user = await getUser();
  if (!user) return { error: "Not signed in" };

  try {
    await deleteAddress(id);
    revalidatePath("/account/addresses");
    return { success: true };
  } catch (err: any) {
    console.error(err);
    return { error: "Failed to delete address" };
  }
}
