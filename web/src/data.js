export const REPO = "https://github.com/Hxrshxl/invoiceManagement-Backend-";
export const PORTFOLIO = "https://portfolio-psi-ten-53.vercel.app";

export const nav = [
  { href: "#flow", label: "How it works" },
  { href: "#rules", label: "Rules" },
  { href: "#api", label: "API" },
  { href: "#status", label: "Status" },
];

export const sampleInvoice = {
  number: "INV-51360468",
  date: "2026-06-01",
  seller: { name: "Acme Studio Pvt Ltd", gstin: "27ABCDE1234F1Z5" },
  buyer: { name: "Globex LLC", sow: "Website rebuild", po: "PO-1" },
  lines: [
    { no: 1, item: "Design", qty: 2, amount: "200.10" },
    { no: 2, item: "Build", qty: 1, amount: "400.00" },
    { no: 3, item: "Hosting", qty: 3, amount: "0.30" },
  ],
  total: "INR 600.40",
};

// The stamp on the hero invoice walks through an invoice's life.
export const stampStates = [
  { label: "DRAFTED", tone: "stamp" },
  { label: "APPROVED", tone: "ok" },
  { label: "PAID", tone: "ok" },
];

export const flow = [
  { title: "SOW", body: "Contract value, currency and the dates it's valid." },
  { title: "Plan", body: "Dated slices of the SOW, like 40% on 1 June." },
  { title: "Line items", body: "What each slice pays for: design, build, hosting." },
  { title: "Draft", body: "On the day, every due plan becomes a draft invoice." },
  { title: "Approve", body: "Check it, add lines while it's a draft, then approve." },
  { title: "Paid", body: "Record the payment and send the PDF." },
];

export const rules = [
  {
    tag: "Contract cap",
    title: "Plans can't outgrow the SOW",
    body: "Payment plans across every version of a SOW can't add up to more than its value, and must fall inside its dates.",
  },
  {
    tag: "Line items",
    title: "Totals that check themselves",
    body: "Each line must equal rate × qty, and a plan's lines can't exceed the plan. Plans that don't add up are flagged, not invoiced.",
  },
  {
    tag: "No duplicates",
    title: "One invoice per plan",
    body: "A unique index means two runs at the same moment still create one invoice. Tested with real races.",
  },
  {
    tag: "All or nothing",
    title: "Transactions",
    body: "An invoice and its lines, or a payment and the invoice's paid date, are saved together or not at all.",
  },
  {
    tag: "Exact money",
    title: "No floating-point drift",
    body: "Amounts are stored as NUMERIC, so 0.1 + 0.2 is 0.30, not 0.30000000000000004.",
  },
  {
    tag: "History",
    title: "Nothing is overwritten",
    body: "An update archives the old row and saves a new version under the same public ID.",
  },
];

export const apiPoints = [
  "API keys on every route, compared in constant time",
  "Validated JSON in, clear errors out (400, 401, 404, 409)",
  "PDF export with GSTIN, PAN, SOW and PO",
  "SQL migrations that run once, under a lock",
];

export const ready = [
  ["Organizations, customers, SOWs", "CRUD"],
  ["Payment plans and line items", "with caps"],
  ["Daily invoice generation", "race-safe"],
  ["Approve, cancel, payments", "transactional"],
  ["PDF invoices", "pdfkit"],
  ["API keys, migrations, Docker, CI", "22 tests"],
];

export const cooking = [
  "GST calculation on invoices",
  "Keys scoped to one organization",
  "OpenAPI docs",
  "Emailing invoices to the SOW's contacts",
  "Partial payments",
];

export const quickstart = [
  {
    title: "1. Clone",
    code: `git clone ${REPO}.git\ncd invoiceManagement-Backend-`,
  },
  {
    title: "2. Start it",
    code: "docker compose up --build\n# Postgres + API on :3000,\n# migrations run on start",
  },
  {
    title: "3. Call it",
    code: 'curl localhost:3000/health\n# {"status":"ok"}',
  },
];

export const endpoints = [
  ["Organizations", ["createOrganization", "getAllOrganizations", "getOrganizationById"]],
  ["Customers", ["createCustomer", "getAllCustomers", "getCustomerById"]],
  ["SOWs", ["createSow", "getAllSows", "getSowById"]],
  ["Payment plans", ["createSowPaymentPlan", "getAllSowPaymentPlans", "getSowPaymentPlanById", "getSowPaymentPlansBySowId", "getInvoiceSchedule"]],
  ["Plan line items", ["createSowPaymentPlanLineItem", "getAllSowPaymentPlanLineItems"]],
  ["Invoices", ["generateInvoicesForToday", "getAllInvoices", "getInvoiceById", "approveInvoice", "cancelInvoice"]],
  ["Invoice line items", ["createInvoiceLineItem", "getInvoiceLineItemsByInvoiceId"]],
  ["Payments", ["createPayment", "getPaymentByInvoiceId"]],
];
