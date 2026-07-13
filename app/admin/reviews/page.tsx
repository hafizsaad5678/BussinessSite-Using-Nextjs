import { getAllReviewsAdmin } from "@/lib/data/reviews";
import { AdminReviewsClient } from "@/components/admin/AdminReviewsClient";

export const metadata = {
  title: "Manage Reviews - Admin Dashboard",
};

export default async function AdminReviewsPage() {
  const reviews = await getAllReviewsAdmin();
  return <AdminReviewsClient reviews={reviews} />;
}
