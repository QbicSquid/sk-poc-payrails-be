import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PaymentType } from '@prisma/client';

export class CreatePaymentRecordDto {
  @IsString()
  companyId: string;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsNumber()
  year: number;

  @IsNumber()
  month: number;

  @IsOptional()
  @IsString()
  paymentIntentId?: string;

  @IsOptional()
  @IsEnum(PaymentType)
  type?: PaymentType;

  @IsOptional()
  @IsString()
  description?: string;
}


