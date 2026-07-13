import type { SalesData } from "@/components/admin/SalesMetrics";
import { formatPKR } from "@/lib/format";

export type ReportData = {
  period: { from: string; to: string };
  sales: SalesData;
  orderCounts: Record<string, number>;
  topProducts: { name: string; revenue: number; qty: number }[];
  inventory: { name: string; sku: string; stock: number; price_pkr: number; low_stock_threshold: number }[];
  generatedAt: string;
};

/** Generates and downloads a simple PDF report using jsPDF + autoTable */
export async function downloadReportPDF(data: ReportData, companyName: string) {
  // Dynamically import to keep initial bundle small
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();

  // Header
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text(companyName, 14, 20);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(`Sales Report — ${data.period.from} to ${data.period.to}`, 14, 28);
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(`Generated: ${data.generatedAt}`, 14, 34);
  doc.setTextColor(0);

  let y = 42;

  // Sales summary
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text("Sales Summary", 14, y);
  y += 2;

  autoTable(doc, {
    startY: y + 2,
    head: [["Metric", "Amount"]],
    body: [
      ["Gross Sales", formatPKR(data.sales.grossSales)],
      ["Discounts Given", formatPKR(data.sales.discountsGiven)],
      ["Net Sales", formatPKR(data.sales.netSales)],
      ["Shipping Collected", formatPKR(data.sales.shippingCollected)],
      ["Total Revenue", formatPKR(data.sales.totalRevenue)],
    ],
    styles: { fontSize: 9 },
    headStyles: { fillColor: [139, 58, 26] },
    theme: "striped",
    margin: { left: 14, right: 14 },
  });

  y = (doc as any).lastAutoTable.finalY + 10;

  // Order status
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text("Orders by Status", 14, y);

  autoTable(doc, {
    startY: y + 2,
    head: [["Status", "Count"]],
    body: Object.entries(data.orderCounts).map(([k, v]) => [k, String(v)]),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [139, 58, 26] },
    theme: "striped",
    margin: { left: 14, right: 14 },
  });

  y = (doc as any).lastAutoTable.finalY + 10;

  // Top products
  if (data.topProducts.length > 0) {
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Top Products", 14, y);

    autoTable(doc, {
      startY: y + 2,
      head: [["Product", "Revenue", "Units Sold"]],
      body: data.topProducts.map((p) => [p.name, formatPKR(p.revenue), String(p.qty)]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [139, 58, 26] },
      theme: "striped",
      margin: { left: 14, right: 14 },
    });

    y = (doc as any).lastAutoTable.finalY + 10;
  }

  // Inventory
  if (data.inventory.length > 0) {
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Inventory", 14, y);

    autoTable(doc, {
      startY: y + 2,
      head: [["Name", "SKU", "Price", "Stock", "Low Threshold"]],
      body: data.inventory.map((p) => [
        p.name,
        p.sku,
        formatPKR(p.price_pkr),
        String(p.stock),
        String(p.low_stock_threshold),
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [139, 58, 26] },
      theme: "striped",
      margin: { left: 14, right: 14 },
    });
  }

  doc.save(`report-${data.period.from}-${data.period.to}.pdf`);
}
