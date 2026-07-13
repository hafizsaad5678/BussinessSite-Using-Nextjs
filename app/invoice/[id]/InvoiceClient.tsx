"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Printer, ArrowLeft, Download } from "lucide-react";
import { toast } from "sonner";
import { formatPKR } from "@/lib/format";

const BRAND = {
  company_name: "Asif Brothers",
  address: "Main Bazar, Gujranwala, Punjab, Pakistan",
  phone: "+92-300-0000000",
  email: "info@asifbrothers.pk",
};

type Order = {
  id: string;
  orderNumber: string;
  email: string;
  status: string;
  paymentStatus: string;
  couponCode: string | null;
  notes: string | null;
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

export function InvoiceClient({ order, items }: { order: Order; items: OrderItem[] }) {
  const [downloading, setDownloading] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const addr = order.shippingAddress as any;
  const issueDate = new Date(order.createdAt).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function handlePrint() {
    window.print();
  }

  async function handleDownloadPDF() {
    setDownloading(true);
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });

      // Header
      doc.setFontSize(22);
      doc.setTextColor(2, 8, 23);
      doc.text(BRAND.company_name, 40, 60);
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(BRAND.address, 40, 80);
      doc.text(BRAND.phone, 40, 95);
      doc.text(BRAND.email, 40, 110);

      // Title
      doc.setFontSize(26);
      doc.setTextColor(2, 8, 23);
      doc.text("INVOICE", 550, 60, { align: "right" });
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(`# ${order.orderNumber}`, 550, 80, { align: "right" });
      doc.text(`Date: ${issueDate}`, 550, 95, { align: "right" });

      // Bill To
      doc.setFontSize(10);
      doc.text("BILL TO", 40, 150);
      doc.setFontSize(11);
      doc.setTextColor(2, 8, 23);
      doc.text(addr?.full_name || "", 40, 165);
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text(addr?.phone || "", 40, 180);
      doc.text(`${addr?.line1 || ""}${addr?.line2 ? `, ${addr.line2}` : ""}`, 40, 195);
      doc.text(`${addr?.city || ""}, ${addr?.province || ""} ${addr?.postal_code || ""}`, 40, 210);

      // Table
      const tableBody = items.map((item) => [
        item.productName || "Unknown",
        item.productSku || "-",
        item.quantity.toString(),
        formatPKR(item.unitPricePkr),
        formatPKR(item.subtotalPkr),
      ]);

      autoTable(doc, {
        startY: 230,
        head: [["Description", "SKU", "Qty", "Unit Price", "Total"]],
        body: tableBody,
        theme: "plain",
        headStyles: { fillColor: [241, 245, 249], textColor: [2, 8, 23], fontStyle: "bold" },
        bodyStyles: { textColor: [2, 8, 23] },
        styles: { cellPadding: 8, fontSize: 10 },
        columnStyles: {
          0: { cellWidth: 180 },
          2: { halign: "right" },
          3: { halign: "right" },
          4: { halign: "right", fontStyle: "bold" },
        },
      });

      const finalY = (doc as any).lastAutoTable.finalY || 230;
      let y = finalY + 30;

      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139);
      doc.text("Subtotal", 400, y);
      doc.setTextColor(2, 8, 23);
      doc.text(formatPKR(order.subtotalPkr), 550, y, { align: "right" });
      y += 20;

      if (Number(order.discountPkr) > 0) {
        doc.setTextColor(100, 116, 139);
        doc.text("Discount", 400, y);
        doc.setTextColor(184, 115, 51);
        doc.text(`-${formatPKR(order.discountPkr)}`, 550, y, { align: "right" });
        y += 20;
      }

      doc.setTextColor(100, 116, 139);
      doc.text("Shipping", 400, y);
      doc.setTextColor(2, 8, 23);
      doc.text(Number(order.shippingPkr) === 0 ? "Free" : formatPKR(order.shippingPkr), 550, y, { align: "right" });
      y += 20;

      doc.setDrawColor(226, 232, 240);
      doc.line(400, y - 10, 550, y - 10);

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(2, 8, 23);
      doc.text("Total", 400, y + 5);
      doc.text(formatPKR(order.totalPkr), 550, y + 5, { align: "right" });

      doc.save(`Invoice-${order.orderNumber}.pdf`);
    } catch (err: any) {
      console.error("Failed to generate PDF", err);
      toast.error(err.message || "Failed to generate PDF");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Toolbar — hidden on print */}
      <div className="print:hidden sticky top-0 z-10 border-b border-border bg-background px-6 py-3 flex items-center justify-between gap-4">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to orders
        </Link>
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-secondary"
          >
            <Printer className="h-4 w-4" /> Print
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="inline-flex items-center gap-2 rounded-md bg-copper px-4 py-2 text-sm font-medium text-copper-foreground disabled:opacity-50 hover:bg-copper/90 transition-colors"
          >
            <Download className="h-4 w-4" /> {downloading ? "Generating..." : "Download PDF"}
          </button>
        </div>
      </div>

      {/* Invoice document */}
      <div ref={printRef} className="max-w-3xl mx-auto p-8 md:p-12 print:p-0 print:max-w-none">
        {/* Header */}
        <div className="flex items-start justify-between mb-10 gap-6">
          <div>
            <div className="text-2xl font-bold text-foreground mb-0.5">{BRAND.company_name}</div>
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

        {/* Bill to */}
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

        {/* Items table */}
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

        {/* Totals */}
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

        {/* Footer */}
        <div className="border-t border-border pt-6 text-xs text-muted-foreground text-center space-y-1">
          <p>Thank you for shopping with {BRAND.company_name}!</p>
          <p>For any queries, contact us at {BRAND.email} or {BRAND.phone}</p>
          <p>{BRAND.address}</p>
        </div>
      </div>

      <style>{`
        @media print {
          body { background: white !important; }
          .print\\:hidden { display: none !important; }
          .print\\:p-0 { padding: 0 !important; }
          .print\\:max-w-none { max-width: none !important; }
        }
      `}</style>
    </div>
  );
}
