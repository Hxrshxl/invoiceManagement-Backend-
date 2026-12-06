import { IsString, IsNotEmpty, IsNumber, Min } from "class-validator";

export class CreateSowPaymentPlanLineItemDto {
  @IsString()
  @IsNotEmpty()
  sowPaymentPlanUId: string;

  @IsString()
  @IsNotEmpty()
  sowUId: string;

  @IsString()
  @IsNotEmpty()
  orderId: string;

  @IsString()
  @IsNotEmpty()
  particular: string;

  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  rate: number;

  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  unit: number;

  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  total: number;
}