import { getUser } from "@/lib/auth/session";
import { getWishlist } from "@/lib/data/wishlist";
import { WishlistClient } from "./WishlistClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Wishlist — My Account",
};

export default async function AccountWishlistPage() {
  const user = await getUser();
  if (!user) return null;

  const items = await getWishlist(user.id);

  return <WishlistClient initialItems={items as any} />;
}
