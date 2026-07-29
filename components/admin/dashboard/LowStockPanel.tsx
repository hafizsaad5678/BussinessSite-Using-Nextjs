type Product = { id: string; name: string; sku: string | null; stock: number };

export function LowStockPanel({ lowStock }: { lowStock: Product[] }) {
  return (
    <div className="surface-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-display text-xl">Low stock alerts</h2>
        {lowStock.length > 0 && (
          <span className="rounded-full bg-destructive/10 text-destructive text-xs font-semibold px-2.5 py-1">
            {lowStock.length} items
          </span>
        )}
      </div>
      {lowStock.length === 0 ? (
        <p className="text-sm text-muted-foreground">All products well stocked.</p>
      ) : (
        <div className="space-y-2">
          {lowStock.map((p) => (
            <div key={p.id} className="flex justify-between items-center py-2.5 border-b border-border last:border-0">
              <div>
                <div className="text-sm font-medium">{p.name}</div>
                <div className="text-xs text-muted-foreground font-mono">{p.sku}</div>
              </div>
              <span className="rounded-full bg-destructive/10 text-destructive px-2.5 py-0.5 text-xs font-semibold">
                {p.stock} left
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
