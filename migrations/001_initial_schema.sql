-- Initial schema: the tables the app used to create with sequelize.sync().
-- IF NOT EXISTS makes this a no-op on databases that sync already created.

DO $$ BEGIN
  CREATE TYPE enum_invoices_status AS ENUM ('Drafted', 'Approved', 'Cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS organizations (
    id uuid PRIMARY KEY,
    version integer DEFAULT 1 NOT NULL,
    archive boolean DEFAULT false NOT NULL,
    "organizationUId" uuid NOT NULL,
    "gstNo" character varying(255) NOT NULL,
    "panNo" character varying(255) NOT NULL,
    "legalOrganizationName" character varying(255) NOT NULL,
    "invoiceTemplateId" character varying(255) NOT NULL,
    "shortName" character varying(255) NOT NULL,
    "contactName" character varying(255) NOT NULL,
    "displayName" character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    "addressId" character varying(255) NOT NULL,
    phone character varying(255) NOT NULL,
    "createdAt" timestamp with time zone NOT NULL DEFAULT now(),
    "updatedAt" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
    id uuid PRIMARY KEY,
    version integer DEFAULT 1 NOT NULL,
    archive boolean DEFAULT false NOT NULL,
    "customerUId" uuid NOT NULL,
    "organizationId" uuid NOT NULL,
    "legalName" character varying(255) NOT NULL,
    "shortName" character varying(255) NOT NULL,
    "displayName" character varying(255) NOT NULL,
    "addressId" character varying(255) NOT NULL,
    "isMSASigned" boolean DEFAULT false NOT NULL,
    "msaSignedOn" date NOT NULL,
    "msaValidFrom" date NOT NULL,
    "msaValidUpto" date NOT NULL,
    "isNDASigned" boolean DEFAULT false NOT NULL,
    "ndaSignedOn" date NOT NULL,
    "ndaValidFrom" date NOT NULL,
    "ndaValidUpto" date NOT NULL,
    "createdAt" timestamp with time zone NOT NULL DEFAULT now(),
    "updatedAt" timestamp with time zone NOT NULL DEFAULT now(),
    FOREIGN KEY ("organizationId") REFERENCES organizations(id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sows (
    id uuid PRIMARY KEY,
    version integer DEFAULT 1 NOT NULL,
    archive boolean DEFAULT false NOT NULL,
    "sowUId" uuid NOT NULL,
    "customerId" uuid NOT NULL,
    title character varying(255) NOT NULL,
    "totalValue" double precision NOT NULL,
    currency character varying(255) NOT NULL,
    "validFrom" date NOT NULL,
    "validUpto" date NOT NULL,
    "customerPONumber" character varying(255) NOT NULL,
    "customerSONumber" character varying(255) NOT NULL,
    "invoiceEmailAddresses" character varying(255)[] DEFAULT (ARRAY[]::character varying[])::character varying(255)[] NOT NULL,
    "createdAt" timestamp with time zone NOT NULL DEFAULT now(),
    "updatedAt" timestamp with time zone NOT NULL DEFAULT now(),
    FOREIGN KEY ("customerId") REFERENCES customers(id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sow_payment_plans (
    id uuid PRIMARY KEY,
    version integer DEFAULT 1 NOT NULL,
    archive boolean DEFAULT false NOT NULL,
    "sowPaymentPlanUId" uuid NOT NULL,
    "sowId" uuid NOT NULL,
    "customerId" uuid NOT NULL,
    "plannedInvoiceDate" date NOT NULL,
    "totalActualAmount" double precision NOT NULL,
    "createdAt" timestamp with time zone NOT NULL DEFAULT now(),
    "updatedAt" timestamp with time zone NOT NULL DEFAULT now(),
    FOREIGN KEY ("customerId") REFERENCES customers(id) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY ("sowId") REFERENCES sows(id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sow_payment_plan_line_items (
    id uuid PRIMARY KEY,
    version integer DEFAULT 1 NOT NULL,
    archive boolean DEFAULT false NOT NULL,
    "sowPaymentPlanLineItemUId" uuid NOT NULL,
    "sowPaymentPlanId" uuid NOT NULL,
    "sowId" uuid NOT NULL,
    "orderId" character varying(255) NOT NULL,
    particular character varying(255) NOT NULL,
    rate double precision NOT NULL,
    unit double precision NOT NULL,
    total double precision NOT NULL,
    "createdAt" timestamp with time zone NOT NULL DEFAULT now(),
    "updatedAt" timestamp with time zone NOT NULL DEFAULT now(),
    FOREIGN KEY ("sowId") REFERENCES sows(id) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY ("sowPaymentPlanId") REFERENCES sow_payment_plans(id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS invoices (
    id uuid PRIMARY KEY,
    version integer DEFAULT 1 NOT NULL,
    archive boolean DEFAULT false NOT NULL,
    "invoiceUId" uuid NOT NULL,
    "sowId" uuid NOT NULL,
    "sowPaymentPlanId" uuid NOT NULL,
    "customerId" uuid NOT NULL,
    status enum_invoices_status DEFAULT 'Drafted'::enum_invoices_status NOT NULL,
    "totalInvoiceValue" double precision NOT NULL,
    "invoiceAmount" double precision NOT NULL,
    "invoiceTaxAmount" double precision DEFAULT '0'::double precision NOT NULL,
    "invoiceSentOn" date,
    "paymentReceivedOn" date,
    "invoiceVersionNo" integer DEFAULT 1 NOT NULL,
    "paymentId" uuid,
    "createdAt" timestamp with time zone NOT NULL DEFAULT now(),
    "updatedAt" timestamp with time zone NOT NULL DEFAULT now(),
    FOREIGN KEY ("customerId") REFERENCES customers(id) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY ("sowId") REFERENCES sows(id) ON UPDATE CASCADE ON DELETE CASCADE,
    FOREIGN KEY ("sowPaymentPlanId") REFERENCES sow_payment_plans(id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS invoice_line_items (
    id uuid PRIMARY KEY,
    version integer DEFAULT 1 NOT NULL,
    archive boolean DEFAULT false NOT NULL,
    "invoiceLineItemUId" uuid NOT NULL,
    "invoiceId" uuid NOT NULL,
    "orderNo" character varying(255) NOT NULL,
    particular character varying(255) NOT NULL,
    rate double precision NOT NULL,
    unit double precision NOT NULL,
    total double precision NOT NULL,
    "createdAt" timestamp with time zone NOT NULL DEFAULT now(),
    "updatedAt" timestamp with time zone NOT NULL DEFAULT now(),
    FOREIGN KEY ("invoiceId") REFERENCES invoices(id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payments (
    id uuid PRIMARY KEY,
    version integer DEFAULT 1 NOT NULL,
    archive boolean DEFAULT false NOT NULL,
    "paymentUId" uuid NOT NULL,
    "invoiceId" uuid NOT NULL,
    "paymentDate" date NOT NULL,
    "forExAmount" double precision DEFAULT '0'::double precision NOT NULL,
    currency character varying(255) NOT NULL,
    "indianAmount" double precision DEFAULT '0'::double precision NOT NULL,
    "isFullPayment" boolean DEFAULT false NOT NULL,
    "bankPayment" character varying(255),
    details text,
    "createdAt" timestamp with time zone NOT NULL DEFAULT now(),
    "updatedAt" timestamp with time zone NOT NULL DEFAULT now(),
    FOREIGN KEY ("invoiceId") REFERENCES invoices(id) ON UPDATE CASCADE ON DELETE CASCADE
);
