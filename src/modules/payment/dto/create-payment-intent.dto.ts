import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PaymentType } from '@prisma/client';

export class CreatePaymentIntentDto {
  @IsString()
  companyId: string;

  @IsNumber()
  @Min(0.5)
  amount: number; // amount in major units (e.g., USD)

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsEnum(PaymentType)
  type?: PaymentType;

  @IsOptional()
  @IsNumber()
  year?: number;

  @IsOptional()
  @IsNumber()
  month?: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  receiptEmail?: string;
}
