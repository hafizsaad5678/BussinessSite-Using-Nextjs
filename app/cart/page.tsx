import { getUser } from "@/lib/auth/session";
import { getCartItems } from "@/lib/data/cart";
import { CartClient } from "./CartClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your Cart — Asif Brothers",
  robots: { index: false },
};

export default async function CartPage() {
  const user = await getUser();
  const items = user ? await getCartItems(user.id) : null;

  return <CartClient initialItems={items} signedIn={!!user} />;
}
