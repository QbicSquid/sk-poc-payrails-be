import {
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';
import { PaymentType } from '@prisma/client';

export class CreatePaymentDto {
  @IsString()
  companyId: string;

  @IsIn(['PLATFORM', 'MONTHLY', 'OPERATIONAL'])
  type: PaymentType;

  @IsOptional()
  @IsInt()
  @Min(1970)
  year?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @IsPositive()
  month?: number;

  @IsPositive()
  amount: number;
}
