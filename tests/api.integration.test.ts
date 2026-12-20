import fs from "fs";
import path from "path";
import request from "supertest";
import type { Application } from "express";
import type { Sequelize } from "sequelize";

// Runs the whole flow against a real Postgres. Set TEST_DATABASE_URL to run it;
// the database is wiped first, so never point it at real data.
const describeDb = process.env.TEST_DATABASE_URL ? describe : describe.skip;

describeDb("API against Postgres", () => {
  let app: Application;
  let sequelize: Sequelize;
  const KEY = "test-key";

  const post = (path: string, body: object = {}) =>
    request(app).post(path).set("Authorization", `Bearer ${KEY}`).send(body);

  beforeAll(async () => {
    sequelize = (await import("../src/postgresDB/pgConfig")).default;
    await import("../src/models/index");
    const { runMigrations } = await import("../src/postgresDB/migrate");
    const { buildContainer } = await import("../src/container");
    const { createApp } = await import("../src/app");

    await sequelize.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
    await runMigrations(sequelize);
    app = createApp({ container: buildContainer(), sequelize, apiKeys: [KEY] });
  });

  afterAll(async () => {
    await sequelize?.close();
  });

  const dates = {
    isMSASigned: true, msaSignedOn: "2026-01-01", msaValidFrom: "2026-01-01", msaValidUpto: "2027-01-01",
    isNDASigned: true, ndaSignedOn: "2026-01-01", ndaValidFrom: "2026-01-01", ndaValidUpto: "2027-01-01",
  };
  const ids: Record<string, string> = {};

  it("serves the landing page and health without a key, and needs a key for /api", async () => {
    expect((await request(app).get("/health")).status).toBe(200);
    expect((await request(app).post("/api/invoices/getAllInvoices")).status).toBe(401);

    // The landing page is served once web/ has been built (npm run build:web).
    if (fs.existsSync(path.resolve(__dirname, "../web/dist/index.html"))) {
      const page = await request(app).get("/");
      expect(page.status).toBe(200);
      expect(page.text).toContain("<title>Invoice API");
    }
  });

  it("sets up an organization, customers and a SOW", async () => {
    const org = await post("/api/organizations/createOrganization", {
      gstNo: "27ABCDE1234F1Z5", panNo: "ABCDE1234F", legalOrganizationName: "Acme Studio", invoiceTemplateId: "t1",
      shortName: "Acme", contactName: "A", displayName: "Acme", email: "billing@acme.test", addressId: "a1", phone: "1",
    });
    expect(org.status).toBe(201);
    ids.org = org.body.data.organizationUId;

    const customer = await post("/api/customers/createCustomer", {
      organizationUId: ids.org, legalName: "Globex", shortName: "G", displayName: "Globex", addressId: "b1", ...dates,
    });
    const other = await post("/api/customers/createCustomer", {
      organizationUId: ids.org, legalName: "Initech", shortName: "I", displayName: "Initech", addressId: "b2", ...dates,
    });
    ids.customer = customer.body.data.customerUId;
    ids.otherCustomer = other.body.data.customerUId;

    const sow = await post("/api/sows/createSow", {
      customerUId: ids.customer, title: "Website rebuild", totalValue: 1000.3, currency: "INR",
      validFrom: "2026-01-01", validUpto: "2026-12-31", customerPONumber: "PO-1", customerSONumber: "SO-1",
      invoiceEmailAddresses: ["ap@globex.test"],
    });
    expect(sow.status).toBe(201);
    expect(sow.body.data.totalValue).toBe(1000.3); // NUMERIC comes back as a number
    ids.sow = sow.body.data.sowUId;
  });

  it("checks payment plans against the SOW", async () => {
    const plan = (body: object) =>
      post("/api/sowPaymentPlans/createSowPaymentPlan", {
        sowUId: ids.sow, customerUId: ids.customer, plannedInvoiceDate: "2026-06-01", totalActualAmount: 100, ...body,
      });

    expect((await plan({ customerUId: ids.otherCustomer })).status).toBe(400);
    expect((await plan({ plannedInvoiceDate: "2027-02-01" })).status).toBe(400);
    expect((await plan({ totalActualAmount: -1 })).status).toBe(400);

    const p1 = await plan({ totalActualAmount: 600.1 });
    const p2 = await plan({ totalActualAmount: 400.2 });
    expect(p1.status).toBe(201);
    expect(p2.status).toBe(201);
    ids.plan1 = p1.body.data.sowPaymentPlanUId;
    ids.plan2 = p2.body.data.sowPaymentPlanUId;

    // 600.10 + 400.20 = 1000.30, the full SOW value: nothing more fits.
    const over = await plan({ totalActualAmount: 0.01 });
    expect(over.status).toBe(400);
    expect(over.body.message).toContain("exceeds SOW total value");
  });

  it("checks plan line items", async () => {
    const line = (body: object) =>
      post("/api/sowPaymentPlanLineItems/createSowPaymentPlanLineItem", { sowUId: ids.sow, ...body });

    expect((await line({ sowPaymentPlanUId: ids.plan1, orderId: "1", particular: "Design", rate: 100, unit: 3, total: 301 })).status).toBe(400);
    expect((await line({ sowPaymentPlanUId: ids.plan1, orderId: "1", particular: "Design", rate: 100.05, unit: 2, total: 200.1 })).status).toBe(201);
    expect((await line({ sowPaymentPlanUId: ids.plan1, orderId: "2", particular: "Build", rate: 400, unit: 1, total: 400 })).status).toBe(201);
    const over = await line({ sowPaymentPlanUId: ids.plan1, orderId: "3", particular: "Extra", rate: 1, unit: 1, total: 1 });
    expect(over.status).toBe(400);

    // Plan 2 gets only half its amount in line items.
    expect((await line({ sowPaymentPlanUId: ids.plan2, orderId: "1", particular: "Half", rate: 200, unit: 1, total: 200 })).status).toBe(201);
  });

  it("generates each invoice once, even when two runs race", async () => {
    const [a, b] = await Promise.all([
      post("/api/invoices/generateInvoicesForToday", { date: "2026-06-01" }),
      post("/api/invoices/generateInvoicesForToday", { date: "2026-06-01" }),
    ]);
    const generated = [...a.body.data, ...b.body.data];
    expect(generated).toHaveLength(1);
    expect(generated[0]).toMatchObject({ status: "Drafted", invoiceAmount: 600.1 });
    expect(a.body.mismatched).toEqual([{ sowPaymentPlanUId: ids.plan2, planAmount: 400.2, lineItemsTotal: 200 }]);
    ids.invoice = generated[0].invoiceUId;

    const all = await post("/api/invoices/getAllInvoices");
    expect(all.body.data).toHaveLength(1);
    expect(all.body.data[0].InvoiceLineItems.map((l: any) => l.particular)).toEqual(["Design", "Build"]);
  });

  it("keeps invoice totals in step with added line items", async () => {
    const added = await post("/api/invoiceLineItems/createInvoiceLineItem", {
      invoiceUId: ids.invoice, orderNo: "3", particular: "Hosting", rate: 0.1, unit: 3, total: 0.3,
    });
    expect(added.status).toBe(201);

    const invoice = await post("/api/invoices/getInvoiceById", { invoiceUId: ids.invoice });
    expect(invoice.body.data).toMatchObject({ invoiceAmount: 600.4, totalInvoiceValue: 600.4 });

    const lines = await post("/api/invoiceLineItems/getInvoiceLineItemsByInvoiceId", { invoiceUId: ids.invoice });
    expect(lines.status).toBe(200);
    expect(lines.body.data).toHaveLength(3);
  });

  it("only takes payment on approved invoices, once", async () => {
    const payment = {
      invoiceUId: ids.invoice, paymentDate: "2026-06-10", forExAmount: 0, currency: "INR", indianAmount: 600.4, isFullPayment: true,
    };
    expect((await post("/api/payments/createPayment", payment)).status).toBe(400);

    expect((await post("/api/invoices/approveInvoice", { invoiceUId: ids.invoice })).status).toBe(200);
    const locked = await post("/api/invoiceLineItems/createInvoiceLineItem", {
      invoiceUId: ids.invoice, orderNo: "4", particular: "Late", rate: 1, unit: 1, total: 1,
    });
    expect(locked.status).toBe(409);

    const results = await Promise.all([
      post("/api/payments/createPayment", payment),
      post("/api/payments/createPayment", payment),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);

    const invoice = await post("/api/invoices/getInvoiceById", { invoiceUId: ids.invoice });
    expect(invoice.body.data.paymentReceivedOn).toBe("2026-06-10");
  });

  it("exports the invoice as a PDF", async () => {
    const res = await post("/api/invoices/getInvoiceById", { invoiceUId: ids.invoice, export: true })
      .buffer(true)
      .parse((res, done) => {
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => chunks.push(c));
        res.on("end", () => done(null, Buffer.concat(chunks)));
      });
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toBe("application/pdf");
    expect((res.body as Buffer).subarray(0, 5).toString()).toBe("%PDF-");
  });
});
