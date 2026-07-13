import { getUser } from "@/lib/auth/session";
import { getProfile } from "@/lib/data/profile";
import { ProfileClient } from "./ProfileClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profile — My Account",
};

export default async function AccountPage() {
  const user = await getUser();
  
  // Layout already checks user, but TS needs it
  if (!user) return null;

  const profile = await getProfile(user.id);
  
  return (
    <ProfileClient 
      email={user.email} 
      initialFullName={profile?.fullName ?? ""} 
      initialPhone={profile?.phone ?? ""} 
    />
  );
}
