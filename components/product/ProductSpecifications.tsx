type Props = {
  description: string | null;
  specifications: Record<string, any>;
  capacityLiters: number | null;
  warrantyMonths: number | null;
  sku: string | null;
};

export function ProductSpecifications({ description, specifications, capacityLiters, warrantyMonths, sku }: Props) {
  const hasSpecs = specifications && Object.keys(specifications).length > 0;

  return (
    <>
      <div className="surface-card p-6 space-y-4">
        <h3 className="text-display text-xl">Description</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </div>

      {hasSpecs && (
        <div className="surface-card p-6">
          <h3 className="text-display text-xl mb-4">Specifications</h3>
          <dl className="grid grid-cols-2 gap-y-3 text-sm">
            {capacityLiters && (
              <>
                <dt className="text-muted-foreground">Capacity</dt>
                <dd>{capacityLiters} L</dd>
              </>
            )}
            {warrantyMonths && (
              <>
                <dt className="text-muted-foreground">Warranty</dt>
                <dd>{warrantyMonths} months</dd>
              </>
            )}
            {sku && (
              <>
                <dt className="text-muted-foreground">SKU</dt>
                <dd>{sku}</dd>
              </>
            )}
            {Object.entries(specifications).map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-muted-foreground capitalize">{k.replace(/_/g, " ")}</dt>
                <dd>{Array.isArray(v) ? v.join(", ") : String(v)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </>
  );
}
