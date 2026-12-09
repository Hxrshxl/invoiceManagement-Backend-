import { injectable, inject } from "inversify";
import { Logger } from "winston";
import TYPES from "../types/inversifyTypes";
import Invoice from "../models/invoiceModel";
import InvoiceLineItem from "../models/invoiceLineItemModel";
import Payment from "../models/paymentModel";
import Customer from "../models/customerModel";
import Organization from "../models/organizationModel";
import Sow from "../models/sowModel";
import { renderInvoicePdf } from "../common/invoicePdf";
import SowPaymentPlanLineItem from "../models/sowPaymentPlanLineItemModel";
import { IInvoice } from "../interfaces/invoiceInterface";
import { round2, sumMoney } from "../common/money";
import { UpdateInvoiceDto } from "../dto/updateInvoiceDto";
import {
  IInvoiceDbService,
  IInvoiceLineItemDbService,
  ISowPaymentPlanDbService,
} from "../postgresDB/pgInterface";

export interface MismatchedPlan {
  sowPaymentPlanUId: string;
  planAmount: number;
  lineItemsTotal: number;
}

export interface GenerateInvoicesResult {
  invoices: IInvoice[];
  skipped: number;
  mismatched: MismatchedPlan[];
}

// Line items come back from the database in no set order. Sort by order number,
// comparing digits as numbers so "10" comes after "2".
const byOrderNo = <T extends { orderNo: string }>(items: T[]): T[] =>
  items.slice().sort((a, b) => String(a.orderNo).localeCompare(String(b.orderNo), undefined, { numeric: true }));

// YYYY-MM-DD in the server's time zone.
const localDateString = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

@injectable()
class InvoiceService {
  constructor(
    @inject(TYPES.InvoiceDbService)
    private readonly invoiceDbService: IInvoiceDbService,

    @inject(TYPES.InvoiceLineItemDbService)
    private readonly invoiceLineItemDbService: IInvoiceLineItemDbService,

    @inject(TYPES.SowPaymentPlanDbService)
    private readonly sowPaymentPlanDbService: ISowPaymentPlanDbService,

    @inject(TYPES.Logger)
    private readonly logger: Logger
  ) {}

  // Turns every payment plan due on `date` (default: today) into a Drafted invoice.
  // - Each invoice and its line items are written in one transaction.
  // - A plan that already has an invoice is skipped. A unique index backs this up, so
  //   two runs at the same time still can't invoice a plan twice.
  // - A plan with line items is invoiced only if they add up to the plan amount;
  //   otherwise it's reported in `mismatched` for someone to fix.
  // - A plan with no line items gets one line for the full amount.
  async generateInvoicesForToday(date?: string): Promise<GenerateInvoicesResult> {
    try {
      const today = date ?? localDateString(new Date());
      this.logger.info(`Generating invoices for date: ${today}`);

      const duePlans = await this.sowPaymentPlanDbService.findSowPaymentPlansByDate(today);

      if (!duePlans.length) {
        this.logger.warn(`No payment plans due today: ${today}`);
        return { invoices: [], skipped: 0, mismatched: [] };
      }

      this.logger.info(`Found ${duePlans.length} payment plans due today`);

      const invoices: IInvoice[] = [];
      const mismatched: MismatchedPlan[] = [];
      let skipped = 0;

      for (const plan of duePlans) {
        const existingInvoice = await this.invoiceDbService.findInvoiceBySowPaymentPlanId(plan.id!);
        if (existingInvoice) {
          this.logger.warn(`Invoice already exists for sowPaymentPlanId: ${plan.id} — skipping`);
          skipped++;
          continue;
        }

        const planAmount = round2(plan.totalActualAmount);
        const planItems  = ((plan as any).SowPaymentPlanLineItems as SowPaymentPlanLineItem[]) ?? [];
        const itemsTotal = sumMoney(planItems.map((li) => li.total));

        if (planItems.length > 0 && itemsTotal !== planAmount) {
          this.logger.warn(
            `Line items for plan ${plan.sowPaymentPlanUId} add up to ${itemsTotal}, plan amount is ${planAmount} — not invoiced`
          );
          mismatched.push({
            sowPaymentPlanUId: plan.sowPaymentPlanUId,
            planAmount,
            lineItemsTotal: itemsTotal,
          });
          continue;
        }

        const lines = planItems.length
          ? planItems
              .slice()
              .sort((x, y) => String(x.orderId).localeCompare(String(y.orderId), undefined, { numeric: true }))
              .map((li) => ({ orderNo: li.orderId, particular: li.particular, rate: li.rate, unit: li.unit, total: round2(li.total) }))
          : [{ orderNo: "1", particular: "As per payment plan", rate: planAmount, unit: 1, total: planAmount }];

        const invoice               = new Invoice();
        invoice.sowId               = plan.sowId;
        invoice.customerId          = plan.customerId;
        invoice.sowPaymentPlanId    = plan.id!;
        invoice.status              = "Drafted";
        invoice.invoiceAmount       = planAmount;
        invoice.invoiceTaxAmount    = 0;
        invoice.totalInvoiceValue   = planAmount;
        invoice.invoiceVersionNo    = 1;
        invoice.version             = 1;
        invoice.archive             = false;

        let createdInvoice: Invoice;
        try {
          createdInvoice = await this.invoiceDbService.withTransaction(async (transaction) => {
            const created = await this.invoiceDbService.createInvoice(invoice, { transaction });
            for (const line of lines) {
              const invoiceLineItem       = new InvoiceLineItem();
              invoiceLineItem.invoiceId   = created.id!;
              invoiceLineItem.orderNo     = line.orderNo;
              invoiceLineItem.particular  = line.particular;
              invoiceLineItem.rate        = line.rate;
              invoiceLineItem.unit        = line.unit;
              invoiceLineItem.total       = line.total;
              invoiceLineItem.version     = 1;
              invoiceLineItem.archive     = false;
              await this.invoiceLineItemDbService.createInvoiceLineItem(invoiceLineItem, { transaction });
            }
            return created;
          });
        } catch (error: any) {
          if (error?.name === "SequelizeUniqueConstraintError") {
            this.logger.warn(`Plan ${plan.id} was invoiced by another request — skipping`);
            skipped++;
            continue;
          }
          throw error;
        }

        this.logger.info(`Invoice created with id: ${createdInvoice.id} for plan: ${plan.id}`);

        invoices.push({
          invoiceUId:        createdInvoice.invoiceUId,
          status:            createdInvoice.status,
          totalInvoiceValue: createdInvoice.totalInvoiceValue,
          invoiceAmount:     createdInvoice.invoiceAmount,
          paymentReceivedOn: createdInvoice.paymentReceivedOn,
          InvoiceLineItems:  lines,
          Payment:           null,
        } as any);
      }

      this.logger.info(`Generated ${invoices.length} invoices, skipped ${skipped}, mismatched ${mismatched.length}`);
      return { invoices, skipped, mismatched };
    } catch (error: any) {
      this.logger.error("Error generating invoices for today", error);
      throw error.status ? error : { status: 500, message: "Failed to generate invoices" };
    }
  }

  async getAllInvoices(): Promise<IInvoice[]> {
    try {
      const invoices = await this.invoiceDbService.findAllInvoices();
      this.logger.info(`Fetched ${invoices.length} invoices`);

      return invoices.map((invoice) => {
        const lineItems    = byOrderNo(((invoice as any).InvoiceLineItems as InvoiceLineItem[]) ?? []);
        const payment      = (invoice as any).Payment as Payment | null;
        const customer     = (invoice as any).Customer as Customer | null;
        const organization = customer ? (customer as any).Organization as Organization | null : null;

        return {
          invoiceUId:        invoice.invoiceUId,
          status:            invoice.status,
          totalInvoiceValue: invoice.totalInvoiceValue,
          invoiceAmount:     invoice.invoiceAmount,
          paymentReceivedOn: invoice.paymentReceivedOn,
          organizationName:  organization?.legalOrganizationName ?? null,
          customerName:      customer?.legalName                 ?? null,
          InvoiceLineItems: lineItems.map((li) => ({
            orderNo:    li.orderNo,
            particular: li.particular,
            rate:       li.rate,
            unit:       li.unit,
            total:      li.total,
          })),
          Payment: payment ? {
            paymentDate:   payment.paymentDate,
            isFullPayment: payment.isFullPayment,
            bankPayment:   payment.bankPayment,
          } : null,
        } as any;
      });
    } catch (error: any) {
      this.logger.error("Error fetching invoices", error);
      throw error.status ? error : { status: 500, message: "Failed to fetch invoices" };
    }
  }

  async getInvoiceById(invoiceUId: string): Promise<IInvoice> {
    try {
      const invoice = await this.invoiceDbService.findInvoiceByUId(invoiceUId);
      if (!invoice) {
        throw { status: 404, message: "Invoice not found" };
      }
      this.logger.info(`Fetched invoice with UId: ${invoiceUId}`);

      const lineItems    = byOrderNo(((invoice as any).InvoiceLineItems as InvoiceLineItem[]) ?? []);
      const payment      = (invoice as any).Payment as Payment | null;
      const customer     = (invoice as any).Customer as Customer | null;
      const organization = customer ? (customer as any).Organization as Organization | null : null;

      return {
        invoiceUId:        invoice.invoiceUId,
        status:            invoice.status,
        totalInvoiceValue: invoice.totalInvoiceValue,
        invoiceAmount:     invoice.invoiceAmount,
        paymentReceivedOn: invoice.paymentReceivedOn,
        organizationName:  organization?.legalOrganizationName ?? null,
        customerName:      customer?.legalName                 ?? null,
        InvoiceLineItems: lineItems.map((li) => ({
          orderNo:    li.orderNo,
          particular: li.particular,
          rate:       li.rate,
          unit:       li.unit,
          total:      li.total,
        })),
        Payment: payment ? {
          paymentDate:   payment.paymentDate,
          isFullPayment: payment.isFullPayment,
          bankPayment:   payment.bankPayment,
        } : null,
      } as any;
    } catch (error: any) {
      this.logger.error(`Error fetching invoice with UId: ${invoiceUId}`, error);
      throw error.status ? error : { status: 500, message: "Failed to fetch invoice" };
    }
  }

  async approveInvoice(invoiceUId: string): Promise<IInvoice> {
    try {
      const invoice = await this.invoiceDbService.findInvoiceByUId(invoiceUId);
      if (!invoice) {
        throw { status: 404, message: "Invoice not found" };
      }
      if (invoice.status === "Approved") {
        throw { status: 409, message: "Invoice is already approved" };
      }
      if (invoice.status === "Cancelled") {
        throw { status: 409, message: "Cannot approve a cancelled invoice" };
      }

      const updated = await this.invoiceDbService.updateInvoiceStatus(invoice.id!, "Approved");
      this.logger.info(`Invoice approved with UId: ${invoiceUId}`);

      return {
        id:                updated.id,
        invoiceUId:        updated.invoiceUId,
        status:            updated.status,
        totalInvoiceValue: updated.totalInvoiceValue,
        invoiceAmount:     updated.invoiceAmount,
        paymentReceivedOn: updated.paymentReceivedOn,
        InvoiceLineItems:  [],
        Payment:           null,
      } as any;
    } catch (error: any) {
      this.logger.error(`Error approving invoice with UId: ${invoiceUId}`, error);
      throw error.status ? error : { status: 500, message: "Failed to approve invoice" };
    }
  }

  async cancelInvoice(invoiceUId: string): Promise<IInvoice> {
    try {
      const invoice = await this.invoiceDbService.findInvoiceByUId(invoiceUId);
      if (!invoice) {
        throw { status: 404, message: "Invoice not found" };
      }
      if (invoice.status === "Cancelled") {
        throw { status: 409, message: "Invoice is already cancelled" };
      }
      if (invoice.status === "Approved") {
        throw { status: 409, message: "Cannot cancel an approved invoice" };
      }

      const updated = await this.invoiceDbService.updateInvoiceStatus(invoice.id!, "Cancelled");
      this.logger.info(`Invoice cancelled with UId: ${invoiceUId}`);

      return {
        id:                updated.id,
        invoiceUId:        updated.invoiceUId,
        status:            updated.status,
        totalInvoiceValue: updated.totalInvoiceValue,
        invoiceAmount:     updated.invoiceAmount,
        paymentReceivedOn: updated.paymentReceivedOn,
        InvoiceLineItems:  [],
        Payment:           null,
      } as any;
    } catch (error: any) {
      this.logger.error(`Error cancelling invoice with UId: ${invoiceUId}`, error);
      throw error.status ? error : { status: 500, message: "Failed to cancel invoice" };
    }
  }

  // async updateInvoice(dto: UpdateInvoiceDto): Promise<IInvoice> {
  //   try {
  //     const existing = await this.invoiceDbService.findInvoiceByUId(dto.invoiceUId);
  //     if (!existing) {
  //       throw { status: 404, message: "Invoice not found" };
  //     }

  //     await this.invoiceDbService.archiveInvoice(existing.id!);

  //     const updated               = new Invoice();
  //     updated.invoiceUId          = existing.invoiceUId;
  //     updated.version             = existing.version + 1;
  //     updated.archive             = false;
  //     updated.sowId               = existing.sowId;
  //     updated.sowPaymentPlanId    = existing.sowPaymentPlanId;
  //     updated.customerId          = existing.customerId;
  //     updated.status              = dto.status            ?? existing.status;
  //     updated.totalInvoiceValue   = dto.totalInvoiceValue ?? existing.totalInvoiceValue;
  //     updated.invoiceAmount       = dto.invoiceAmount     ?? existing.invoiceAmount;
  //     updated.invoiceTaxAmount    = dto.invoiceTaxAmount  ?? existing.invoiceTaxAmount;
  //     updated.invoiceVersionNo    = dto.invoiceVersionNo  ?? existing.invoiceVersionNo;
  //     updated.invoiceSentOn       = existing.invoiceSentOn;
  //     updated.paymentReceivedOn   = existing.paymentReceivedOn;
  //     updated.paymentId           = existing.paymentId;

  //     const created = await this.invoiceDbService.createInvoice(updated);
  //     this.logger.info(`Invoice updated with UId: ${dto.invoiceUId} version: ${created.version}`);

  //     return {
  //       id:                created.id,
  //       invoiceUId:        created.invoiceUId,
  //       status:            created.status,
  //       totalInvoiceValue: created.totalInvoiceValue,
  //       invoiceAmount:     created.invoiceAmount,
  //       paymentReceivedOn: created.paymentReceivedOn,
  //       InvoiceLineItems:  [],
  //       Payment:           null,
  //     } as any;
  //   } catch (error: any) {
  //     this.logger.error("Error updating invoice", error);
  //     throw error.status ? error : { status: 500, message: "Failed to update invoice" };
  //   }
  // }

  // async deleteInvoice(invoiceUId: string): Promise<{ message: string }> {
  //   try {
  //     const existing = await this.invoiceDbService.findInvoiceByUId(invoiceUId);
  //     if (!existing) {
  //       throw { status: 404, message: "Invoice not found" };
  //     }
  //     await this.invoiceDbService.archiveInvoice(existing.id!);
  //     this.logger.info(`Invoice deleted with UId: ${invoiceUId}`);
  //     return { message: "Invoice deleted successfully" };
  //   } catch (error: any) {
  //     this.logger.error("Error deleting invoice", error);
  //     throw error.status ? error : { status: 500, message: "Failed to delete invoice" };
  //   }
  // }

  async generateInvoicePdf(invoiceUId: string): Promise<Buffer> {
    try {
      const invoice = await this.invoiceDbService.findInvoiceByUId(invoiceUId);
      if (!invoice) {
        throw { status: 404, message: "Invoice not found" };
      }

      const lineItems    = byOrderNo(((invoice as any).InvoiceLineItems as InvoiceLineItem[]) ?? []);
      const customer     = (invoice as any).Customer as Customer | null;
      const organization = customer ? (customer as any).Organization as Organization | null : null;

      const sow = (invoice as any).Sow as Sow | null;

      return await renderInvoicePdf({
        invoiceUId:        invoice.invoiceUId,
        status:            invoice.status,
        issuedOn:          invoice.createdAt,
        currency:          sow?.currency || "INR",
        invoiceAmount:     invoice.invoiceAmount,
        invoiceTaxAmount:  invoice.invoiceTaxAmount,
        totalInvoiceValue: invoice.totalInvoiceValue,
        paymentReceivedOn: invoice.paymentReceivedOn,
        seller: organization
          ? {
              name:  organization.legalOrganizationName,
              gstNo: organization.gstNo,
              panNo: organization.panNo,
              email: organization.email,
              phone: organization.phone,
            }
          : null,
        buyer: customer ? { name: customer.legalName } : null,
        sow:   sow ? { title: sow.title, customerPONumber: sow.customerPONumber } : null,
        lines: lineItems.map((li) => ({
          orderNo:    li.orderNo,
          particular: li.particular,
          rate:       li.rate,
          unit:       li.unit,
          total:      li.total,
        })),
      });
    } catch (error: any) {
      this.logger.error(`Error generating PDF for invoiceUId: ${invoiceUId}`, error);
      throw error.status ? error : { status: 500, message: "Failed to generate invoice PDF" };
    }
  }
}

export default InvoiceService;