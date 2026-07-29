import type { LucideIcon } from "lucide-react";

type Props = {
  icon: LucideIcon;
  label: string;
  value: number | string;
  colorCls: string;
  accent?: boolean;
};

/** Small stat tile used across admin dashboard/inventory pages. */
export function SummaryCard({ icon: Icon, label, value, colorCls, accent = false }: Props) {
  return (
    <div className={`surface-card p-5 ${accent ? "ring-1 ring-current/20" : ""}`}>
      <Icon className={`h-5 w-5 mb-3 ${colorCls}`} />
      <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{label}</div>
      <div className="text-display text-2xl">{value}</div>
    </div>
  );
}
