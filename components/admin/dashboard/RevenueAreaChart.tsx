import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { formatPKR } from "@/lib/format";
import { CHART_TOOLTIP_STYLE, RANGE_LABELS, type RangeKey } from "@/lib/dashboard-utils";

type Props = {
  revenueData: { date: string; revenue: number }[];
  totalRevenue: number;
  range: RangeKey;
};

export function RevenueAreaChart({ revenueData, totalRevenue, range }: Props) {
  return (
    <div className="surface-card p-6">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-display text-xl">Revenue — {RANGE_LABELS[range]}</h2>
        <span className="text-xs text-muted-foreground">{formatPKR(totalRevenue)} total</span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={revenueData} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#b87333" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#b87333" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} interval={Math.floor(revenueData.length / 6)} />
          <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} tickFormatter={(v) => `Rs ${(v / 1000).toFixed(0)}k`} />
          <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v: any) => [formatPKR(v), "Revenue"]} />
          <Area type="monotone" dataKey="revenue" stroke="#b87333" strokeWidth={2} fill="url(#revGrad)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
