import { getUser } from "@/lib/auth/session";
import { PasswordClient } from "./PasswordClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Change Password — My Account",
};

export default async function AccountPasswordPage() {
  const user = await getUser();
  if (!user) return null;

  return <PasswordClient />;
}
