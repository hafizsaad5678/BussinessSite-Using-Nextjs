import { formatPKR } from "@/lib/format";
import { BRAND } from "@/lib/config";

type Order = {
  orderNumber: string;
  status: string;
  paymentStatus: string;
  couponCode: string | null;
  subtotalPkr: string | number;
  discountPkr: string | number;
  shippingPkr: string | number;
  totalPkr: string | number;
  shippingAddress: any;
  createdAt: string | Date;
};

type OrderItem = {
  id: string;
  productName: string;
  productSku: string | null;
  quantity: number;
  unitPricePkr: string | number;
  subtotalPkr: string | number;
};

type Props = {
  order: Order;
  items: OrderItem[];
  printRef: React.RefObject<HTMLDivElement | null>;
};

/** The printable invoice content — shared by the on-screen view and the PDF export. */
export function InvoiceDocument({ order, items, printRef }: Props) {
  const addr = order.shippingAddress as any;
  const issueDate = new Date(order.createdAt).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div ref={printRef} className="max-w-3xl mx-auto p-8 md:p-12 print:p-0 print:max-w-none">
      <div className="flex items-start justify-between mb-10 gap-6">
        <div>
          <div className="text-2xl font-bold text-foreground mb-0.5">{BRAND.name}</div>
          <div className="text-sm text-muted-foreground">{BRAND.address}</div>
          <div className="text-sm text-muted-foreground">{BRAND.phone}</div>
          <div className="text-sm text-muted-foreground">{BRAND.email}</div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-foreground tracking-tight">INVOICE</div>
          <div className="text-sm text-muted-foreground mt-1"># {order.orderNumber}</div>
          <div className="text-sm text-muted-foreground">Date: {issueDate}</div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-6 mb-8 p-5 rounded-xl bg-secondary/40 border border-border">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
            Bill to
          </div>
          <div className="text-sm font-medium">{addr?.full_name}</div>
          <div className="text-sm text-muted-foreground">{addr?.phone}</div>
          <div className="text-sm text-muted-foreground">
            {addr?.line1}
            {addr?.line2 ? `, ${addr.line2}` : ""},<br />
            {addr?.city}, {addr?.province} {addr?.postal_code ?? ""},<br />
            {addr?.country}
          </div>
        </div>
        <div className="text-sm sm:text-right">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
            Order details
          </div>
          <div>
            <span className="text-muted-foreground">Status: </span>
            <span className="capitalize font-medium">{order.status}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Payment: </span>
            <span className="capitalize font-medium">{order.paymentStatus}</span>
          </div>
          {order.couponCode && (
            <div>
              <span className="text-muted-foreground">Coupon: </span>
              <span className="font-medium font-mono">{order.couponCode}</span>
            </div>
          )}
        </div>
      </div>

      <table className="w-full text-sm mb-6">
        <thead>
          <tr className="border-b-2 border-border">
            <th className="py-2 text-left font-semibold text-foreground">Description</th>
            <th className="py-2 text-left font-semibold text-foreground">SKU</th>
            <th className="py-2 text-right font-semibold text-foreground">Qty</th>
            <th className="py-2 text-right font-semibold text-foreground">Unit price</th>
            <th className="py-2 text-right font-semibold text-foreground">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((item) => (
            <tr key={item.id}>
              <td className="py-3 font-medium">{item.productName}</td>
              <td className="py-3 text-muted-foreground font-mono text-xs">
                {item.productSku ?? "—"}
              </td>
              <td className="py-3 text-right">{item.quantity}</td>
              <td className="py-3 text-right">{formatPKR(item.unitPricePkr)}</td>
              <td className="py-3 text-right font-medium">{formatPKR(item.subtotalPkr)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end mb-10">
        <dl className="w-full max-w-xs space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd>{formatPKR(order.subtotalPkr)}</dd>
          </div>
          {Number(order.discountPkr) > 0 && (
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Discount</dt>
              <dd className="text-copper">-{formatPKR(order.discountPkr)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Shipping</dt>
            <dd>{Number(order.shippingPkr) === 0 ? "Free" : formatPKR(order.shippingPkr)}</dd>
          </div>
          <div className="flex justify-between pt-2 border-t-2 border-border text-base font-bold">
            <dt>Total</dt>
            <dd>{formatPKR(order.totalPkr)}</dd>
          </div>
        </dl>
      </div>

      <div className="border-t border-border pt-6 text-xs text-muted-foreground text-center space-y-1">
        <p>Thank you for shopping with {BRAND.name}!</p>
        <p>For any queries, contact us at {BRAND.email} or {BRAND.phone}</p>
        <p>{BRAND.address}</p>
      </div>
    </div>
  );
}
