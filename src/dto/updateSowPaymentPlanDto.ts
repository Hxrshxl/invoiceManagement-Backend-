import { IsString, IsNotEmpty, IsNumber, IsDateString, IsOptional, Min } from "class-validator";

export class UpdateSowPaymentPlanDto {
  @IsString()
  @IsNotEmpty()
  sowPaymentPlanUId: string;

  @IsDateString()
  @IsOptional()
  plannedInvoiceDate?: Date;

  @IsNumber()
  @Min(0)
  @IsOptional()
  totalActualAmount?: number;
}