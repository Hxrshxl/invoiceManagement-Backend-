import "reflect-metadata";
import { Container } from "inversify";
import logger from "./config/logger";
import TYPES from "./types/inversifyTypes";

// ─── Route Classes ────────────────────────────────────────────────────────────
import { OrganizationRoutes } from "./routes/organizationRoutes";
import { CustomerRoutes } from "./routes/customerRoutes";
import { SowRoutes } from "./routes/sowRoutes";
import { SowPaymentPlanRoutes } from "./routes/sowPaymentPlanRoutes";
import { SowPaymentPlanLineItemRoutes } from "./routes/sowPaymentPlanLineItemRoutes";
import { InvoiceRoutes } from "./routes/invoiceRoutes";
import { InvoiceLineItemRoutes } from "./routes/invoiceLineItemRoutes";
import { PaymentRoutes } from "./routes/paymentRoutes";

// ─── DB Services ──────────────────────────────────────────────────────────────
import {
  OrganizationDbService,
  CustomerDbService,
  SowDbService,
  SowPaymentPlanDbService,
  SowPaymentPlanLineItemDbService,
  InvoiceDbService,
  InvoiceLineItemDbService,
  PaymentDbService,
} from "./postgresDB/pgService";

// ─── DB Service Interfaces ────────────────────────────────────────────────────
import {
  IOrganizationDbService,
  ICustomerDbService,
  ISowDbService,
  ISowPaymentPlanDbService,
  ISowPaymentPlanLineItemDbService,
  IInvoiceDbService,
  IInvoiceLineItemDbService,
  IPaymentDbService,
} from "./postgresDB/pgInterface";

// ─── Services ─────────────────────────────────────────────────────────────────
import OrganizationService from "./services/organizationService";
import CustomerService from "./services/customerService";
import SowService from "./services/sowService";
import SowPaymentPlanService from "./services/sowPaymentPlanService";
import SowPaymentPlanLineItemService from "./services/sowPaymentPlanLineItemService";
import InvoiceService from "./services/invoiceService";
import InvoiceLineItemService from "./services/invoiceLineItemService";
import PaymentService from "./services/paymentService";

// ─── Controllers ──────────────────────────────────────────────────────────────
import OrganizationController from "./controllers/organizationController";
import CustomerController from "./controllers/customerController";
import SowController from "./controllers/sowController";
import SowPaymentPlanController from "./controllers/sowPaymentPlanController";
import SowPaymentPlanLineItemController from "./controllers/sowPaymentPlanLineItemController";
import InvoiceController from "./controllers/invoiceController";
import InvoiceLineItemController from "./controllers/invoiceLineItemController";
import PaymentController from "./controllers/paymentController";

export function buildContainer(): Container {
  const container = new Container();

  // ─── Logger ────────────────────────────────────────────────────────────────────
  container.bind(TYPES.Logger).toConstantValue(logger);

  // ─── DB services ───────────────────────────────────────────────────────────────
  container.bind<IOrganizationDbService>(TYPES.OrganizationDbService).to(OrganizationDbService);
  container.bind<ICustomerDbService>(TYPES.CustomerDbService).to(CustomerDbService);
  container.bind<ISowDbService>(TYPES.SowDbService).to(SowDbService);
  container.bind<ISowPaymentPlanDbService>(TYPES.SowPaymentPlanDbService).to(SowPaymentPlanDbService);
  container.bind<ISowPaymentPlanLineItemDbService>(TYPES.SowPaymentPlanLineItemDbService).to(SowPaymentPlanLineItemDbService);
  container.bind<IInvoiceDbService>(TYPES.InvoiceDbService).to(InvoiceDbService);
  container.bind<IInvoiceLineItemDbService>(TYPES.InvoiceLineItemDbService).to(InvoiceLineItemDbService);
  container.bind<IPaymentDbService>(TYPES.PaymentDbService).to(PaymentDbService);

  // ─── Services ──────────────────────────────────────────────────────────────────
  container.bind(TYPES.OrganizationService).to(OrganizationService);
  container.bind(TYPES.CustomerService).to(CustomerService);
  container.bind(TYPES.SowService).to(SowService);
  container.bind(TYPES.SowPaymentPlanService).to(SowPaymentPlanService);
  container.bind(TYPES.SowPaymentPlanLineItemService).to(SowPaymentPlanLineItemService);
  container.bind(TYPES.InvoiceService).to(InvoiceService);
  container.bind(TYPES.InvoiceLineItemService).to(InvoiceLineItemService);
  container.bind(TYPES.PaymentService).to(PaymentService);

  // ─── Controllers ───────────────────────────────────────────────────────────────
  container.bind(TYPES.OrganizationController).to(OrganizationController);
  container.bind(TYPES.CustomerController).to(CustomerController);
  container.bind(TYPES.SowController).to(SowController);
  container.bind(TYPES.SowPaymentPlanController).to(SowPaymentPlanController);
  container.bind(TYPES.SowPaymentPlanLineItemController).to(SowPaymentPlanLineItemController);
  container.bind(TYPES.InvoiceController).to(InvoiceController);
  container.bind(TYPES.InvoiceLineItemController).to(InvoiceLineItemController);
  container.bind(TYPES.PaymentController).to(PaymentController);

  // ─── Routes ────────────────────────────────────────────────────────────────────
  container.bind(TYPES.OrganizationRoutes).to(OrganizationRoutes);
  container.bind(TYPES.CustomerRoutes).to(CustomerRoutes);
  container.bind(TYPES.SowRoutes).to(SowRoutes);
  container.bind(TYPES.SowPaymentPlanRoutes).to(SowPaymentPlanRoutes);
  container.bind(TYPES.SowPaymentPlanLineItemRoutes).to(SowPaymentPlanLineItemRoutes);
  container.bind(TYPES.InvoiceRoutes).to(InvoiceRoutes);
  container.bind(TYPES.InvoiceLineItemRoutes).to(InvoiceLineItemRoutes);
  container.bind(TYPES.PaymentRoutes).to(PaymentRoutes);

  return container;
}
