import { IsString, IsNotEmpty, IsNumber, IsOptional, IsEnum, Min } from "class-validator";
import { InvoiceStatus } from "./createInvoiceDto";

export class UpdateInvoiceDto {
  @IsString()
  @IsNotEmpty()
  invoiceUId: string;

  @IsEnum(InvoiceStatus)
  @IsOptional()
  status?: InvoiceStatus;

  @IsNumber()
  @Min(0)
  @IsOptional()
  totalInvoiceValue?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  invoiceAmount?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  invoiceTaxAmount?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  invoiceVersionNo?: number;
}