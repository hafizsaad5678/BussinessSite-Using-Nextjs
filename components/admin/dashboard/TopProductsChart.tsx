import { BarChart2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { formatPKR } from "@/lib/format";
import { CHART_TOOLTIP_STYLE } from "@/lib/dashboard-utils";

type Props = { topProducts: { name: string; revenue: number; qty: number }[] };

export function TopProductsChart({ topProducts }: Props) {
  return (
    <div className="surface-card p-6">
      <div className="flex items-center gap-2 mb-5">
        <BarChart2 className="h-4 w-4 text-copper" />
        <h2 className="text-display text-xl">Top products by revenue</h2>
      </div>
      {topProducts.length === 0 ? (
        <p className="text-sm text-muted-foreground">No sales data yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={topProducts} layout="vertical" margin={{ left: 8, right: 16, top: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} width={100} />
            <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v: any) => [formatPKR(v), "Revenue"]} />
            <Bar dataKey="revenue" fill="#b87333" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
