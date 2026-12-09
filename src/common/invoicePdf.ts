import PDFDocument from "pdfkit";

export interface InvoicePdfData {
  invoiceUId: string;
  status: string;
  issuedOn: Date | string;
  currency: string;
  invoiceAmount: number;
  invoiceTaxAmount: number;
  totalInvoiceValue: number;
  paymentReceivedOn?: Date | string | null;
  seller: { name: string; gstNo?: string; panNo?: string; email?: string; phone?: string } | null;
  buyer: { name: string } | null;
  sow: { title: string; customerPONumber?: string } | null;
  lines: { orderNo: string; particular: string; rate: number; unit: number; total: number }[];
}

// The built-in PDF fonts have no glyphs for symbols like ₹, so amounts show the
// currency code instead: "INR 1,20,000.00".
const formatMoney = (amount: number, currency: string): string => {
  const code = (currency || "").toUpperCase();
  let digits: string;
  try {
    digits = new Intl.NumberFormat(code === "INR" ? "en-IN" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    digits = Number(amount).toFixed(2);
  }
  return code ? `${code} ${digits}` : digits;
};

const formatDate = (value: Date | string | null | undefined): string => {
  if (!value) return "-";
  const d = new Date(value);
  return isNaN(d.getTime()) ? String(value) : d.toISOString().slice(0, 10);
};

// Short, human-friendly invoice number from the UId.
export const invoiceNumber = (invoiceUId: string): string =>
  `INV-${invoiceUId.replace(/-/g, "").slice(0, 8).toUpperCase()}`;

export function renderInvoicePdf(data: InvoicePdfData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const money = (n: number) => formatMoney(Number(n), data.currency);
    const left = 50;
    const right = 545;

    // Header
    doc.font("Helvetica-Bold").fontSize(22).text("INVOICE", left, 50);
    doc.font("Helvetica").fontSize(10);
    doc.text(invoiceNumber(data.invoiceUId), left, 50, { align: "right" });
    doc.text(`Date: ${formatDate(data.issuedOn)}`, { align: "right" });
    doc.text(`Status: ${data.status}`, { align: "right" });

    // From / bill to
    const top = 120;
    doc.font("Helvetica-Bold").text("From", left, top);
    doc.font("Helvetica").text(data.seller?.name ?? "-", left, top + 15, { width: 240 });
    if (data.seller?.gstNo) doc.text(`GSTIN: ${data.seller.gstNo}`, { width: 240 });
    if (data.seller?.panNo) doc.text(`PAN: ${data.seller.panNo}`, { width: 240 });
    if (data.seller?.email) doc.text(data.seller.email, { width: 240 });
    if (data.seller?.phone) doc.text(data.seller.phone, { width: 240 });
    const fromBottom = doc.y;

    doc.font("Helvetica-Bold").text("Bill to", 320, top);
    doc.font("Helvetica").text(data.buyer?.name ?? "-", 320, top + 15, { width: 225 });
    if (data.sow?.title) doc.text(`SOW: ${data.sow.title}`, { width: 225 });
    if (data.sow?.customerPONumber) doc.text(`PO: ${data.sow.customerPONumber}`, { width: 225 });

    // Line items table
    let y = Math.max(fromBottom, doc.y) + 30;
    const cols = { no: left, item: 100, rate: 330, unit: 410, total: 460 };
    const header = () => {
      doc.font("Helvetica-Bold").fontSize(10);
      doc.text("#", cols.no, y, { width: 45 });
      doc.text("Item", cols.item, y, { width: 220 });
      doc.text("Rate", cols.rate, y, { width: 75, align: "right" });
      doc.text("Qty", cols.unit, y, { width: 45, align: "right" });
      doc.text("Amount", cols.total, y, { width: right - cols.total, align: "right" });
      y += 16;
      doc.moveTo(left, y).lineTo(right, y).strokeColor("#999").stroke();
      y += 6;
      doc.font("Helvetica");
    };
    header();

    for (const line of data.lines) {
      const height = Math.max(doc.heightOfString(line.particular, { width: 220 }), 12);
      if (y + height > 740) {
        doc.addPage();
        y = 50;
        header();
      }
      doc.text(String(line.orderNo), cols.no, y, { width: 45 });
      doc.text(line.particular, cols.item, y, { width: 220 });
      doc.text(money(line.rate), cols.rate, y, { width: 75, align: "right" });
      doc.text(String(Number(line.unit)), cols.unit, y, { width: 45, align: "right" });
      doc.text(money(line.total), cols.total, y, { width: right - cols.total, align: "right" });
      y += height + 8;
    }

    doc.moveTo(left, y).lineTo(right, y).strokeColor("#999").stroke();
    y += 10;

    // Totals
    const totalRow = (label: string, value: string, bold = false) => {
      doc.font(bold ? "Helvetica-Bold" : "Helvetica");
      doc.text(label, 330, y, { width: 120, align: "right" });
      doc.text(value, cols.total, y, { width: right - cols.total, align: "right" });
      y += 16;
    };
    totalRow("Subtotal", money(data.invoiceAmount));
    totalRow("Tax", money(data.invoiceTaxAmount));
    totalRow("Total", money(data.totalInvoiceValue), true);

    if (data.paymentReceivedOn) {
      y += 10;
      doc.font("Helvetica").text(`Paid on ${formatDate(data.paymentReceivedOn)}`, left, y);
    }

    doc.end();
  });
}
