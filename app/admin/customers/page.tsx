import { db } from "@/lib/db";
import { profiles } from "@/lib/schema";
import { desc } from "drizzle-orm";

export const metadata = {
  title: "Customers - Admin Dashboard",
};

export default async function AdminCustomersPage() {
  const customers = await db.query.profiles.findMany({
    orderBy: [desc(profiles.createdAt)],
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
          People
        </div>
        <h1 className="text-display text-4xl">Customers</h1>
        <p className="text-sm text-muted-foreground mt-1">{customers.length} registered customers</p>
      </div>

      <div className="surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="text-left px-4 py-3">Name</th>
                <th className="text-left px-4 py-3">Email</th>
                <th className="text-left px-4 py-3">Phone</th>
                <th className="text-left px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium">{p.fullName ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.email ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.phone ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(p.createdAt).toLocaleDateString("en-PK")}
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-muted-foreground">
                    No customers yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
