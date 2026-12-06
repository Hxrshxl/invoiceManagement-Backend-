import { IsString, IsNotEmpty, IsNumber, IsBoolean, IsDateString, IsOptional, Min } from "class-validator";

export class UpdatePaymentDto {
  @IsString()
  @IsNotEmpty()
  paymentUId: string;

  @IsDateString()
  @IsOptional()
  paymentDate?: Date;

  @IsNumber()
  @Min(0)
  @IsOptional()
  forExAmount?: number;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  indianAmount?: number;

  @IsBoolean()
  @IsOptional()
  isFullPayment?: boolean;

  @IsString()
  @IsOptional()
  bankPayment?: string;

  @IsString()
  @IsOptional()
  details?: string;
}