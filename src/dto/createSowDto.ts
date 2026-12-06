import { IsString, IsNotEmpty, IsNumber, IsDateString, IsArray, Min } from "class-validator";

export class CreateSowDto {
  @IsString()
  @IsNotEmpty()
  customerUId: string;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  totalValue: number;

  @IsString()
  @IsNotEmpty()
  currency: string;

  @IsDateString()
  @IsNotEmpty()
  validFrom: Date;

  @IsDateString()
  @IsNotEmpty()
  validUpto: Date;

  @IsString()
  @IsNotEmpty()
  customerPONumber: string;

  @IsString()
  @IsNotEmpty()
  customerSONumber: string;

  @IsArray()
  @IsString({ each: true })
  invoiceEmailAddresses: string[];
}