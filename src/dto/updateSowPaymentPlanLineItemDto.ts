import { IsString, IsNotEmpty, IsNumber, IsOptional, Min } from "class-validator";

export class UpdateSowPaymentPlanLineItemDto {
  @IsString()
  @IsNotEmpty()
  sowPaymentPlanLineItemUId: string;

  @IsString()
  @IsOptional()
  orderId?: string;

  @IsString()
  @IsOptional()
  particular?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  rate?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  unit?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  total?: number;
}