# Invoice Management API

A backend for billing clients against signed Statements of Work (SOWs). You record organizations, customers and SOWs, then split each SOW into dated payment plans. When a plan's date comes, the API turns it into a draft invoice that someone approves, exports as a PDF and marks as paid.

Built with Express, TypeScript, InversifyJS for dependency injection, and Sequelize on PostgreSQL.

## How billing flows

```
Organization ─┬─ Customer ── SOW ── Payment plan ── Plan line items
              │                          │
              │                          ▼  (on the planned date)
              └──────────────────── Invoice ── Invoice line items
                                         │
                                         ▼
                                      Payment
```

1. **SOW**: the contract value, currency and validity dates for a customer.
2. **Payment plan**: a dated slice of the SOW (for example 40% on 1 June).
3. **Plan line items**: what the slice is for (design, build, hosting...).
4. **Generate invoices**: `generateInvoicesForToday` turns every plan due on a date into a **Drafted** invoice, copying its line items.
5. **Approve or cancel** the draft. Line items can still be added while it's a draft.
6. **Record the payment** on an approved invoice, and export the invoice as a PDF at any point.

## Business rules

- A SOW's payment plans can't add up to more than the SOW's value.
- A plan must belong to the SOW's customer, and its date must fall inside the SOW's validity.
- A line item's total must equal rate × unit, and a plan's line items can't add up to more than the plan.
- When invoices are generated:
  - A plan with line items is invoiced only if they add up to the plan amount. If not, it is listed under `mismatched` in the response so someone can fix it.
  - A plan without line items gets one line for its full amount.
  - Each invoice is written in one transaction together with its line items.
  - A plan is never invoiced twice. A unique index enforces this, so two runs at the same moment still produce one invoice.
- Line items can be added to Drafted invoices only. The invoice totals update to match.
- A payment can be recorded only on an Approved invoice, and only once. The payment and the invoice's paid date are saved together.
- Money is stored as `NUMERIC`, so amounts don't pick up floating-point drift.
- Updates keep history: the old row is archived and a new version is saved with the same public UId.

## Running locally

With Docker:

```sh
docker compose up --build
curl localhost:3000/health
```

Without Docker you need Node 20+ and PostgreSQL:

```sh
npm install
cp .env.example .env     # set DB_* or DATABASE_URL, and API_KEYS
npm run dev
```

The server applies any pending migrations when it starts. Set `MIGRATE_ON_START=false` to run them yourself with `npm run migrate`.

## Authentication

Every `/api` route needs an API key from `API_KEYS`. Send it in either header:

```sh
curl -X POST localhost:3000/api/invoices/getAllInvoices \
  -H "Authorization: Bearer $API_KEY"
# or
curl -X POST localhost:3000/api/invoices/getAllInvoices -H "x-api-key: $API_KEY"
```

`GET /health` is open, for uptime checks.

## Endpoints

Every endpoint is a `POST` with a JSON body. Records are identified by their public UIds (`customerUId`, `invoiceUId`...).

| Resource | Endpoints under `/api/...` |
| --- | --- |
| Organizations | `organizations/createOrganization`, `getAllOrganizations`, `getOrganizationById` |
| Customers | `customers/createCustomer`, `getAllCustomers`, `getCustomerById` |
| SOWs | `sows/createSow`, `getAllSows`, `getSowById` |
| Payment plans | `sowPaymentPlans/createSowPaymentPlan`, `getAllSowPaymentPlans`, `getSowPaymentPlanById`, `getSowPaymentPlansBySowId`, `getInvoiceSchedule` |
| Plan line items | `sowPaymentPlanLineItems/createSowPaymentPlanLineItem`, `getAllSowPaymentPlanLineItems` |
| Invoices | `invoices/generateInvoicesForToday`, `getAllInvoices`, `getInvoiceById`, `approveInvoice`, `cancelInvoice` |
| Invoice line items | `invoiceLineItems/createInvoiceLineItem`, `getInvoiceLineItemsByInvoiceId` |
| Payments | `payments/createPayment`, `getPaymentByInvoiceId` |

Examples:

```sh
# Invoice every plan due on a date (leave out "date" for today)
curl -X POST localhost:3000/api/invoices/generateInvoicesForToday \
  -H "x-api-key: $API_KEY" -H "content-type: application/json" \
  -d '{"date": "2026-06-01"}'

# Download an invoice as a PDF
curl -X POST localhost:3000/api/invoices/getInvoiceById \
  -H "x-api-key: $API_KEY" -H "content-type: application/json" \
  -d '{"invoiceUId": "<uid>", "export": true}' -o invoice.pdf
```

Responses look like `{ "success": true, "message": "...", "data": ... }`. Errors use the right status code (400, 401, 404, 409) with `success: false` and a message.

## Tests

```sh
npm test
```

- Unit tests cover the money helpers, API key auth, invoice generation (with in-memory fakes in place of the database) and the PDF.
- The integration test runs the full flow, from organization to paid invoice, against a real Postgres. It includes two invoice-generation runs and two payments racing each other. It runs only when `TEST_DATABASE_URL` is set, and **it wipes that database**:

```sh
TEST_DATABASE_URL=postgres://postgres@localhost:5432/invoice_test npm test
```

CI runs both on every push.

## Project layout

```
migrations/        SQL migrations, applied in order
src/
  server.ts        starts the app: connect, migrate, listen, shut down cleanly
  app.ts           Express app: auth, routes, error handling
  container.ts     InversifyJS bindings
  routes/ → controllers/ → services/ → postgresDB/pgService.ts
  models/          Sequelize models
  dto/             request validation (class-validator)
  common/          money helpers, PDF rendering
  middleware/      API key auth, error handlers
web/               landing page (Vite + React), served at /
tests/
```

## Landing page

`web/` is the landing page: a Vite + React + Tailwind app.

```sh
cd web
npm install
npm run dev        # http://localhost:5173
```

`npm run build:web` (from the repo root) builds it into `web/dist`. The API then serves it at `/`, and the Docker image builds it in. To host it on its own, import the repo on Vercel with **Root Directory** set to `web`; Vercel detects Vite.

## Deploying

Any host that runs a Docker image or Node 20 works. It needs:

- `DATABASE_URL` (set `DB_SSL=true` for hosted Postgres such as Neon or Supabase);
- `API_KEYS`.

A free Neon database plus a free Render web service is enough to try it out.
