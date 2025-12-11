import { IsOptional, IsString } from 'class-validator';

export class CalculatePricingDto {
  @IsString()
  companyId: string;

  @IsOptional()
  @IsString()
  roleId?: string;

  @IsOptional()
  @IsString()
  simulationType?: string;
}

