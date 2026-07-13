"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  FolderTree,
  MessageSquare,
  ArrowLeft,
  ShoppingBag,
  Settings,
  Star,
  Warehouse,
} from "lucide-react";
import { NotificationBell } from "@/components/admin/NotificationBell";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/inventory", label: "Inventory", icon: Warehouse },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
  { href: "/admin/abandoned-carts", label: "Abandoned Carts", icon: ShoppingBag },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="bg-sidebar text-sidebar-foreground lg:min-h-screen p-5 lg:sticky lg:top-0 lg:self-start">
      <div className="flex items-center justify-between mb-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="thermal-gradient grid h-8 w-8 place-items-center rounded-md font-display text-base font-semibold">
            A
          </span>
          <span className="text-display text-base">Admin</span>
        </Link>
        <NotificationBell />
      </div>

      <nav className="space-y-0.5">
        {nav.map((n) => {
          const active = n.exact ? pathname === n.href : pathname.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-md transition-colors ${
                active
                  ? "bg-sidebar-accent text-sidebar-foreground font-medium"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              }`}
            >
              <n.icon className="h-4 w-4" /> {n.label}
            </Link>
          );
        })}
      </nav>

      <Link
        href="/"
        className="mt-8 flex items-center gap-2 text-xs text-sidebar-foreground/60 hover:text-copper"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to site
      </Link>
    </aside>
  );
}
