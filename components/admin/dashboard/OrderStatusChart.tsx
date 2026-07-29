import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { CHART_TOOLTIP_STYLE, RANGE_LABELS, STATUS_COLORS, type RangeKey } from "@/lib/dashboard-utils";

type Props = {
  statusData: { name: string; value: number }[];
  range: RangeKey;
};

export function OrderStatusChart({ statusData, range }: Props) {
  return (
    <div className="surface-card p-6">
      <h2 className="text-display text-xl mb-5">Orders by status — {RANGE_LABELS[range]}</h2>
      {statusData.length === 0 ? (
        <p className="text-sm text-muted-foreground">No orders yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={statusData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label={({ name, percent }: any) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
              labelLine={false}
            >
              {statusData.map((entry) => (
                <Cell key={entry.name} fill={STATUS_COLORS[entry.name] ?? "#94a3b8"} />
              ))}
            </Pie>
            <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
            <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: 11 }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
