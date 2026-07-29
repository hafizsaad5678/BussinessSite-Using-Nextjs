"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Printer, ArrowLeft, Download } from "lucide-react";
import { toast } from "sonner";
import { generateInvoicePdf } from "@/lib/invoice-pdf";
import { InvoiceDocument } from "@/components/invoice/InvoiceDocument";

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

  function handlePrint() {
    window.print();
  }

  async function handleDownloadPDF() {
    setDownloading(true);
    try {
      await generateInvoicePdf(order, items);
    } catch (err: any) {
      console.error("Failed to generate PDF", err);
      toast.error(err.message || "Failed to generate PDF");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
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

      <InvoiceDocument order={order} items={items} printRef={printRef} />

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
