import { getUser } from "@/lib/auth/session";
import { getUserAddresses } from "@/lib/data/addresses";
import { AddressListClient } from "./AddressListClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Addresses — My Account",
};

export default async function AccountAddressesPage() {
  const user = await getUser();
  if (!user) return null;

  const addresses = await getUserAddresses(user.id);

  return <AddressListClient initialAddresses={addresses as any} />;
}
