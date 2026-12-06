import { IsNotEmpty, IsNumber, IsString, Min } from "class-validator";

export class CreateInvoiceLineItemDto {
  @IsString()
  @IsNotEmpty()
  invoiceUId: string;

  @IsString()
  @IsNotEmpty()
  orderNo: string;

  @IsString()
  @IsNotEmpty()
  particular: string;

  @IsNumber()
  @Min(0)
  rate: number;

  @IsNumber()
  @Min(0)
  unit: number;

  @IsNumber()
  @Min(0)
  total: number;
}