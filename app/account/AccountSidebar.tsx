"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Package, MapPin, Heart, Lock, LogOut, LayoutDashboard } from "lucide-react";
import { signOut } from "@/lib/auth/actions";

const nav = [
  { href: "/account", label: "Profile", icon: User, exact: true },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/password", label: "Password", icon: Lock },
];

export function AccountSidebar({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();

  return (
    <aside className="surface-card p-3 h-fit lg:sticky lg:top-20">
      <nav className="space-y-0.5">
        {nav.map((n) => {
          const isActive = n.exact 
            ? pathname === n.href 
            : pathname.startsWith(n.href);

          return (
            <Link
              key={n.href}
              href={n.href}
              className={[
                "flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-md transition-colors",
                isActive 
                  ? "bg-secondary text-foreground font-medium" 
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              ].join(" ")}
            >
              <n.icon className="h-4 w-4" /> {n.label}
            </Link>
          );
        })}

        {isAdmin && (
          <div className="pt-2 mt-2 border-t border-border">
            <Link
              href="/admin"
              className="flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-md text-copper hover:bg-copper/10 font-medium transition-colors"
            >
              <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
            </Link>
          </div>
        )}

        <form action={signOut} className="block w-full pt-1">
          <button
            type="submit"
            className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </form>
      </nav>
    </aside>
  );
}
