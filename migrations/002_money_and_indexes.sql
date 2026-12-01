-- Store money as NUMERIC instead of double precision, so 0.1 + 0.2 stays 0.3.
-- Rates and units get 4 decimal places; amounts get 2.
ALTER TABLE sows                        ALTER COLUMN "totalValue"        TYPE numeric(14, 2) USING round("totalValue"::numeric, 2);
ALTER TABLE sow_payment_plans           ALTER COLUMN "totalActualAmount" TYPE numeric(14, 2) USING round("totalActualAmount"::numeric, 2);

ALTER TABLE sow_payment_plan_line_items ALTER COLUMN rate  TYPE numeric(14, 4) USING round(rate::numeric, 4);
ALTER TABLE sow_payment_plan_line_items ALTER COLUMN unit  TYPE numeric(14, 4) USING round(unit::numeric, 4);
ALTER TABLE sow_payment_plan_line_items ALTER COLUMN total TYPE numeric(14, 2) USING round(total::numeric, 2);

ALTER TABLE invoices ALTER COLUMN "totalInvoiceValue" TYPE numeric(14, 2) USING round("totalInvoiceValue"::numeric, 2);
ALTER TABLE invoices ALTER COLUMN "invoiceAmount"     TYPE numeric(14, 2) USING round("invoiceAmount"::numeric, 2);
ALTER TABLE invoices ALTER COLUMN "invoiceTaxAmount"  DROP DEFAULT;
ALTER TABLE invoices ALTER COLUMN "invoiceTaxAmount"  TYPE numeric(14, 2) USING round("invoiceTaxAmount"::numeric, 2);
ALTER TABLE invoices ALTER COLUMN "invoiceTaxAmount"  SET DEFAULT 0;

ALTER TABLE invoice_line_items ALTER COLUMN rate  TYPE numeric(14, 4) USING round(rate::numeric, 4);
ALTER TABLE invoice_line_items ALTER COLUMN unit  TYPE numeric(14, 4) USING round(unit::numeric, 4);
ALTER TABLE invoice_line_items ALTER COLUMN total TYPE numeric(14, 2) USING round(total::numeric, 2);

ALTER TABLE payments ALTER COLUMN "forExAmount"  DROP DEFAULT;
ALTER TABLE payments ALTER COLUMN "forExAmount"  TYPE numeric(14, 2) USING round("forExAmount"::numeric, 2);
ALTER TABLE payments ALTER COLUMN "forExAmount"  SET DEFAULT 0;
ALTER TABLE payments ALTER COLUMN "indianAmount" DROP DEFAULT;
ALTER TABLE payments ALTER COLUMN "indianAmount" TYPE numeric(14, 2) USING round("indianAmount"::numeric, 2);
ALTER TABLE payments ALTER COLUMN "indianAmount" SET DEFAULT 0;

-- Updates keep history: the old row is archived and a new version is inserted with the
-- same public UId. Only one live (archive = false) row may exist per UId.
CREATE UNIQUE INDEX IF NOT EXISTS organizations_live_uid         ON organizations ("organizationUId")                  WHERE archive = false;
CREATE UNIQUE INDEX IF NOT EXISTS customers_live_uid             ON customers ("customerUId")                          WHERE archive = false;
CREATE UNIQUE INDEX IF NOT EXISTS sows_live_uid                  ON sows ("sowUId")                                    WHERE archive = false;
CREATE UNIQUE INDEX IF NOT EXISTS sow_payment_plans_live_uid     ON sow_payment_plans ("sowPaymentPlanUId")            WHERE archive = false;
CREATE UNIQUE INDEX IF NOT EXISTS sow_plan_line_items_live_uid   ON sow_payment_plan_line_items ("sowPaymentPlanLineItemUId") WHERE archive = false;
CREATE UNIQUE INDEX IF NOT EXISTS invoices_live_uid              ON invoices ("invoiceUId")                            WHERE archive = false;
CREATE UNIQUE INDEX IF NOT EXISTS invoice_line_items_live_uid    ON invoice_line_items ("invoiceLineItemUId")          WHERE archive = false;
CREATE UNIQUE INDEX IF NOT EXISTS payments_live_uid              ON payments ("paymentUId")                            WHERE archive = false;

-- One invoice per payment plan and one payment per invoice, even if two requests race.
CREATE UNIQUE INDEX IF NOT EXISTS invoices_one_per_plan          ON invoices ("sowPaymentPlanId")                      WHERE archive = false;
CREATE UNIQUE INDEX IF NOT EXISTS payments_one_per_invoice       ON payments ("invoiceId")                             WHERE archive = false;

-- Foreign keys and lookups the services filter on.
CREATE INDEX IF NOT EXISTS customers_organization_id   ON customers ("organizationId");
CREATE INDEX IF NOT EXISTS sows_customer_id            ON sows ("customerId");
CREATE INDEX IF NOT EXISTS sow_payment_plans_sow_id    ON sow_payment_plans ("sowId");
CREATE INDEX IF NOT EXISTS sow_payment_plans_date      ON sow_payment_plans ("plannedInvoiceDate") WHERE archive = false;
CREATE INDEX IF NOT EXISTS sow_plan_line_items_plan_id ON sow_payment_plan_line_items ("sowPaymentPlanId");
CREATE INDEX IF NOT EXISTS invoices_sow_id             ON invoices ("sowId");
CREATE INDEX IF NOT EXISTS invoices_customer_id        ON invoices ("customerId");
CREATE INDEX IF NOT EXISTS invoice_line_items_invoice  ON invoice_line_items ("invoiceId");
