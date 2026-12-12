import InvoiceService from "../src/services/invoiceService";
import { renderInvoicePdf, invoiceNumber } from "../src/common/invoicePdf";

// InvoiceService only talks to the database through injected services,
// so these tests swap in in-memory fakes. No database needed.
const silentLogger: any = { info: () => {}, warn: () => {}, error: () => {}, debug: () => {} };

function makeService(plans: any[], existingPlanIds: string[] = []) {
  const created: { invoices: any[]; lines: any[] } = { invoices: [], lines: [] };
  let n = 0;

  const invoiceDb: any = {
    withTransaction: async (work: any) => work("tx"),
    findInvoiceBySowPaymentPlanId: async (id: string) => (existingPlanIds.includes(id) ? { id: "old" } : null),
    createInvoice: async (invoice: any, opts: any) => {
      expect(opts.transaction).toBe("tx");
      // A new model instance already has a UUID id from its default.
      invoice.invoiceUId = `uid-${++n}`;
      created.invoices.push(invoice);
      return invoice;
    },
  };
  const lineDb: any = {
    createInvoiceLineItem: async (line: any, opts: any) => {
      expect(opts.transaction).toBe("tx");
      created.lines.push(line);
      return line;
    },
  };
  const planDb: any = { findSowPaymentPlansByDate: async () => plans };

  return { service: new InvoiceService(invoiceDb, lineDb, planDb, silentLogger), created };
}

const plan = (id: string, amount: number, items: any[] = []) => ({
  id,
  sowPaymentPlanUId: `${id}-uid`,
  sowId: "sow-1",
  customerId: "cust-1",
  totalActualAmount: amount,
  SowPaymentPlanLineItems: items,
});
const item = (orderId: string, rate: number, unit: number) => ({
  orderId,
  particular: `Item ${orderId}`,
  rate,
  unit,
  total: Math.round(rate * unit * 100) / 100,
});

describe("generateInvoicesForToday", () => {
  it("creates a Drafted invoice with the plan's line items, in order", async () => {
    const { service, created } = makeService([
      plan("p1", 600.1, [item("2", 400, 1), item("1", 100.05, 2)]),
    ]);

    const result = await service.generateInvoicesForToday("2026-06-01");

    expect(result.invoices).toHaveLength(1);
    expect(result.skipped).toBe(0);
    expect(created.invoices[0]).toMatchObject({ status: "Drafted", invoiceAmount: 600.1, totalInvoiceValue: 600.1, invoiceTaxAmount: 0 });
    expect(created.lines.map((l) => l.orderNo)).toEqual(["1", "2"]);
    expect(created.lines.every((l) => l.invoiceId === created.invoices[0].id)).toBe(true);
  });

  it("gives a plan without line items one line for the full amount", async () => {
    const { service, created } = makeService([plan("p1", 250)]);

    await service.generateInvoicesForToday("2026-06-01");

    expect(created.lines).toEqual([
      expect.objectContaining({ orderNo: "1", particular: "As per payment plan", rate: 250, unit: 1, total: 250 }),
    ]);
  });

  it("does not invoice a plan whose line items don't add up", async () => {
    const { service, created } = makeService([plan("p1", 400.2, [item("1", 200, 1)])]);

    const result = await service.generateInvoicesForToday("2026-06-01");

    expect(created.invoices).toHaveLength(0);
    expect(result.mismatched).toEqual([{ sowPaymentPlanUId: "p1-uid", planAmount: 400.2, lineItemsTotal: 200 }]);
  });

  it("skips plans that already have an invoice", async () => {
    const { service, created } = makeService([plan("p1", 100), plan("p2", 200)], ["p1"]);

    const result = await service.generateInvoicesForToday("2026-06-01");

    expect(result.skipped).toBe(1);
    expect(created.invoices.map((i) => i.sowPaymentPlanId)).toEqual(["p2"]);
  });

  it("counts a unique-index clash from a parallel run as skipped", async () => {
    const { service } = makeService([plan("p1", 100)]);
    (service as any).invoiceDbService.withTransaction = async () => {
      throw Object.assign(new Error("duplicate"), { name: "SequelizeUniqueConstraintError" });
    };

    const result = await service.generateInvoicesForToday("2026-06-01");

    expect(result).toMatchObject({ invoices: [], skipped: 1 });
  });
});

describe("invoice PDF", () => {
  it("renders a PDF", async () => {
    const pdf = await renderInvoicePdf({
      invoiceUId: "51360468-2f4b-4e38-8f08-1df9a1380cba",
      status: "Approved",
      issuedOn: "2026-06-01",
      currency: "INR",
      invoiceAmount: 600.4,
      invoiceTaxAmount: 0,
      totalInvoiceValue: 600.4,
      seller: { name: "Acme Studio" },
      buyer: { name: "Globex" },
      sow: { title: "Website rebuild" },
      lines: [{ orderNo: "1", particular: "Design", rate: 100.05, unit: 2, total: 200.1 }],
    });
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  });

  it("builds a short invoice number", () => {
    expect(invoiceNumber("51360468-2f4b-4e38-8f08-1df9a1380cba")).toBe("INV-51360468");
  });
});
