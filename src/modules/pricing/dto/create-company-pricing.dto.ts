import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';
import { CountingMode } from '@prisma/client';

export class CreateCompanyPricingDto {
  @IsUUID()
  companyId: string;

  @IsNumber()
  @Min(0)
  platformFee: number;

  @IsNumber()
  @Min(0)
  monthlyFee: number;

  @IsNumber()
  @Min(0)
  perSimulationCost: number;

  @IsEnum(CountingMode)
  @IsOptional()
  countingMode?: CountingMode;

  @IsNumber()
  @IsOptional()
  qualifiedThreshold?: number;

  @IsString()
  @IsOptional()
  simulationType?: string;
}
