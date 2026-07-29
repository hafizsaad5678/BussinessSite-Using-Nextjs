import { formatPKR } from "@/lib/format";
import { BRAND } from "@/lib/config";

type Order = {
  orderNumber: string;
  couponCode: string | null;
  subtotalPkr: string | number;
  discountPkr: string | number;
  shippingPkr: string | number;
  totalPkr: string | number;
  shippingAddress: any;
  createdAt: string | Date;
};

type OrderItem = {
  productName: string;
  productSku: string | null;
  quantity: number;
  unitPricePkr: string | number;
  subtotalPkr: string | number;
};

/** Generates and downloads the invoice PDF. jspdf/jspdf-autotable are dynamically imported to keep them out of the main bundle. */
export async function generateInvoicePdf(order: Order, items: OrderItem[]): Promise<void> {
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  const addr = order.shippingAddress as any;
  const issueDate = new Date(order.createdAt).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });

  doc.setFontSize(22);
  doc.setTextColor(2, 8, 23);
  doc.text(BRAND.name, 40, 60);
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(BRAND.address, 40, 80);
  doc.text(BRAND.phone, 40, 95);
  doc.text(BRAND.email, 40, 110);

  doc.setFontSize(26);
  doc.setTextColor(2, 8, 23);
  doc.text("INVOICE", 550, 60, { align: "right" });
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`# ${order.orderNumber}`, 550, 80, { align: "right" });
  doc.text(`Date: ${issueDate}`, 550, 95, { align: "right" });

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
}
