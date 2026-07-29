import { SHIPPING_RATES, COMPANY_LOCATION } from "@/lib/config";
import { formatPKR } from "@/lib/format";

/** Read-only reference panel explaining how per-product shipping zones resolve. */
export function SettingsShippingReference() {
  return (
    <div className="mt-8 surface-card p-6 space-y-4">
      <div className="text-xs uppercase tracking-wider text-copper font-semibold">How it works</div>
      <h2 className="text-display text-xl">Shipping Zone Pricing</h2>
      <p className="text-sm text-muted-foreground leading-relaxed">
        Shipping fees are calculated per product based on the customer&apos;s delivery address. Each product
        can have up to 4 zone tiers. The <strong>highest fee</strong> across all cart items applies.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-secondary text-xs uppercase tracking-wider text-muted-foreground">
              <th className="text-left px-4 py-2.5 border border-border">Zone</th>
              <th className="text-left px-4 py-2.5 border border-border">Condition</th>
              <th className="text-left px-4 py-2.5 border border-border">Example</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-2.5 border border-border font-medium text-copper">city</td>
              <td className="px-4 py-2.5 border border-border">
                Customer city = <code className="bg-secondary rounded px-1">{COMPANY_LOCATION.city}</code>
              </td>
              <td className="px-4 py-2.5 border border-border text-muted-foreground">Set to 0 for free local delivery</td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 border border-border font-medium text-copper">province</td>
              <td className="px-4 py-2.5 border border-border">
                Customer province = <code className="bg-secondary rounded px-1">{COMPANY_LOCATION.province}</code>
              </td>
              <td className="px-4 py-2.5 border border-border text-muted-foreground">e.g. {formatPKR(500)} within province</td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 border border-border font-medium text-copper">country</td>
              <td className="px-4 py-2.5 border border-border">
                Customer country = <code className="bg-secondary rounded px-1">{COMPANY_LOCATION.country}</code>
              </td>
              <td className="px-4 py-2.5 border border-border text-muted-foreground">e.g. {formatPKR(1200)} nationwide</td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 border border-border font-medium text-copper">international</td>
              <td className="px-4 py-2.5 border border-border">Any other country</td>
              <td className="px-4 py-2.5 border border-border text-muted-foreground">e.g. {formatPKR(5000)} international</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="bg-secondary/50 rounded-md p-4 space-y-2">
        <p className="text-xs font-semibold text-foreground">Fallback (if no zones set on any product)</p>
        <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
          <li>Order subtotal &gt; {formatPKR(SHIPPING_RATES.freeShippingThresholdPkr)} → <strong>{formatPKR(SHIPPING_RATES.discountedFeePkr)}</strong></li>
          <li>Order subtotal ≤ {formatPKR(SHIPPING_RATES.freeShippingThresholdPkr)} → <strong>{formatPKR(SHIPPING_RATES.standardFeePkr)}</strong></li>
          <li>Same city ({COMPANY_LOCATION.city}) → <strong>Free</strong></li>
        </ul>
      </div>

      <p className="text-xs text-muted-foreground">
        To set per-product shipping rates, go to{" "}
        <a href="/admin/products" className="text-copper underline">Products</a> and edit a product&apos;s
        Shipping Zones section. Leave a zone blank to use the fallback rate for that zone.
      </p>
    </div>
  );
}
