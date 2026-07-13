import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth/session";
import { AccountSidebar } from "./AccountSidebar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Account — Asif Brothers",
  robots: { index: false },
};

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  
  if (!user) {
    redirect("/auth?redirect=/account");
  }

  return (
    <section className="container-page py-12 md:py-16">
      <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
        My account
      </div>
      <h1 className="text-display text-4xl mb-10">Welcome back</h1>
      
      <div className="grid lg:grid-cols-[240px_1fr] gap-8">
        <AccountSidebar isAdmin={user.role === "admin"} />
        <div>{children}</div>
      </div>
    </section>
  );
}
