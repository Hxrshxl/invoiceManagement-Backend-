import { IsString, IsNotEmpty, IsNumber, IsDateString, Min } from "class-validator";

export class CreateSowPaymentPlanDto {
  @IsString()
  @IsNotEmpty()
  sowUId: string;

  @IsString()
  @IsNotEmpty()
  customerUId: string;

  @IsDateString()
  @IsNotEmpty()
  plannedInvoiceDate: Date;

  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  totalActualAmount: number;
}