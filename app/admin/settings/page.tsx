import { getSiteSettings } from "@/lib/settings";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const metadata = {
  title: "Settings - Admin Dashboard",
};

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  return <AdminSettingsClient initialSettings={settings} />;
}
