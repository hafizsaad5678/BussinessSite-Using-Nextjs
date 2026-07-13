import { getDashboardData } from "@/lib/data/admin";
import { DashboardClient } from "./DashboardClient";

export default async function AdminDashboardPage() {
  const data = await getDashboardData();
  return <DashboardClient data={data} />;
}
