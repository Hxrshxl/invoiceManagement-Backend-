import { injectable, inject } from "inversify";
import { Request, Response } from "express";
import { Logger } from "winston";
import TYPES from "../types/inversifyTypes";
import InvoiceService from "../services/invoiceService";
import { validateDto, isValidDate } from "../common/typeValidation";
import { invoiceNumber } from "../common/invoicePdf";
import { UpdateInvoiceDto } from "../dto/updateInvoiceDto";

@injectable()
class InvoiceController {
  constructor(
    @inject(TYPES.InvoiceService)
    private readonly invoiceService: InvoiceService,

    @inject(TYPES.Logger)
    private readonly logger: Logger
  ) {}

  async generateInvoicesForTodayHandler(req: Request, res: Response): Promise<void> {
    try {
      const { date } = req.body;
      if (date !== undefined && !isValidDate(date)) {
        res.status(400).json({ success: false, message: "date must be in YYYY-MM-DD format" });
        return;
      }
      const { invoices, skipped, mismatched } = await this.invoiceService.generateInvoicesForToday(date);

      const parts: string[] = [];
      if (invoices.length) parts.push(`${invoices.length} invoice(s) generated`);
      if (skipped) parts.push(`${skipped} already invoiced and skipped`);
      if (mismatched.length) parts.push(`${mismatched.length} not invoiced because line items don't add up to the plan amount`);
      const message = parts.length ? parts.join(", ") : "No payment plans due today";

      res.status(200).json({ success: true, message, data: invoices, mismatched });
    } catch (error: any) {
      this.logger.error("Error in generateInvoicesForTodayHandler", error);
      res.status(error.status || 500).json({ success: false, message: error.message || "Internal server error" });
    }
  }

  async getAllInvoicesHandler(_req: Request, res: Response): Promise<void> {
    try {
      const invoices = await this.invoiceService.getAllInvoices();
      res.status(200).json({ success: true, message: "Invoices fetched successfully", data: invoices });
    } catch (error: any) {
      this.logger.error("Error in getAllInvoicesHandler", error);
      res.status(error.status || 500).json({ success: false, message: error.message || "Internal server error" });
    }
  }

  async getInvoiceByIdHandler(req: Request, res: Response): Promise<void> {
    try {
      const { invoiceUId, export: exportPdf } = req.body;
      if (!invoiceUId) {
        res.status(400).json({ success: false, message: "invoiceUId is required" });
        return;
      }

      if (exportPdf === true) {
        const pdfBuffer = await this.invoiceService.generateInvoicePdf(invoiceUId);
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename=${invoiceNumber(invoiceUId)}.pdf`);
        res.send(pdfBuffer);
        return;
      }

      const invoice = await this.invoiceService.getInvoiceById(invoiceUId);
      res.status(200).json({ success: true, message: "Invoice fetched successfully", data: invoice });
    } catch (error: any) {
      this.logger.error("Error in getInvoiceByIdHandler", error);
      res.status(error.status || 500).json({ success: false, message: error.message || "Internal server error" });
    }
  }

  async approveInvoiceHandler(req: Request, res: Response): Promise<void> {
    try {
      const { invoiceUId } = req.body;
      if (!invoiceUId) {
        res.status(400).json({ success: false, message: "invoiceUId is required" });
        return;
      }
      const invoice = await this.invoiceService.approveInvoice(invoiceUId);
      res.status(200).json({ success: true, message: "Invoice approved successfully", data: invoice });
    } catch (error: any) {
      this.logger.error("Error in approveInvoiceHandler", error);
      res.status(error.status || 500).json({ success: false, message: error.message || "Internal server error" });
    }
  }

  async cancelInvoiceHandler(req: Request, res: Response): Promise<void> {
    try {
      const { invoiceUId } = req.body;
      if (!invoiceUId) {
        res.status(400).json({ success: false, message: "invoiceUId is required" });
        return;
      }
      const invoice = await this.invoiceService.cancelInvoice(invoiceUId);
      res.status(200).json({ success: true, message: "Invoice cancelled successfully", data: invoice });
    } catch (error: any) {
      this.logger.error("Error in cancelInvoiceHandler", error);
      res.status(error.status || 500).json({ success: false, message: error.message || "Internal server error" });
    }
  }

  // async updateInvoiceHandler(req: Request, res: Response): Promise<void> {
  //   try {
  //     const { dto, errors } = await validateDto(UpdateInvoiceDto, req.body);
  //     if (errors.length > 0) {
  //       res.status(400).json({ success: false, message: "Validation failed", errors });
  //       return;
  //     }
  //     const invoice = await this.invoiceService.updateInvoice(dto);
  //     res.status(200).json({ success: true, message: "Invoice updated successfully", data: invoice });
  //   } catch (error: any) {
  //     this.logger.error("Error in updateInvoiceHandler", error);
  //     res.status(error.status || 500).json({ success: false, message: error.message || "Internal server error" });
  //   }
  // }

  // async deleteInvoiceHandler(req: Request, res: Response): Promise<void> {
  //   try {
  //     const { invoiceUId } = req.body;
  //     if (!invoiceUId) {
  //       res.status(400).json({ success: false, message: "invoiceUId is required" });
  //       return;
  //     }
  //     const result = await this.invoiceService.deleteInvoice(invoiceUId);
  //     res.status(200).json({ success: true, message: result.message });
  //   } catch (error: any) {
  //     this.logger.error("Error in deleteInvoiceHandler", error);
  //     res.status(error.status || 500).json({ success: false, message: error.message || "Internal server error" });
  //   }
  // }
}

export default InvoiceController;