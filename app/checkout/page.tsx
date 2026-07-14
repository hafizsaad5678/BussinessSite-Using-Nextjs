import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth/session";
import { getCheckoutData } from "@/lib/data/checkout";
import { db } from "@/lib/db";
import { siteSettings } from "@/lib/schema";
import { CheckoutClient } from "./CheckoutClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout — Asif Brothers",
  robots: { index: false },
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: { coupon?: string };
}) {
  const user = await getUser();
  if (!user) {
    redirect("/auth?redirect=/checkout");
  }

  const data = await getCheckoutData();

  if (!data || data.cartRows.length === 0) {
    redirect("/cart");
  }

  const [settings] = await db.select().from(siteSettings).limit(1);

  return (
    <CheckoutClient
      cartRows={data.cartRows as any}
      savedAddresses={data.savedAddresses as any}
      initialEmail={data.email ?? ""}
      initialCoupon={searchParams.coupon ?? ""}
      siteSettings={settings}
    />
  );
}
