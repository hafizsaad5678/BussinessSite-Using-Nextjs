import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Toaster } from "sonner";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  title: "Admin Dashboard Asif Brothers",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session.user) {
    redirect("/auth");
  }

  if (session.user.role !== "admin") {
    return (
      <div className="min-h-screen grid place-items-center px-4 text-center">
        <div>
          <h1 className="text-display text-3xl mb-3">Admin access required</h1>
          <p className="text-muted-foreground mb-6 max-w-md">
            Your account doesn't have admin permissions. Contact a site owner to grant access.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-4 py-2 text-sm "
          >
            <ArrowLeft className="h-4 w-4" /> Back to site
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[240px_1fr] bg-background">
      <AdminSidebar />
      <main className="p-6 md:p-10">{children}</main>
      <Toaster position="top-center" richColors />
    </div>
  );
}
