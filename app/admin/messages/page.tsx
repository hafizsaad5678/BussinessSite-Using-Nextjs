import { getCustomerMessages } from "@/lib/data/messages";
import { AdminMessagesClient } from "@/components/admin/AdminMessagesClient";

export const metadata = {
  title: "Messages - Admin Dashboard",
};

export default async function AdminMessagesPage() {
  const msgs = await getCustomerMessages();
  return <AdminMessagesClient msgs={msgs} />;
}
