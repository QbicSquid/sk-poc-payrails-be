import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { CountingMode } from '@prisma/client';

export class MonthlyDueDto {
  @IsString()
  companyId: string;

  @Type(() => Number)
  @IsInt()
  @Min(1970)
  year: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  month: number;

  @IsOptional()
  @IsString()
  roleId?: string;

  @IsOptional()
  @IsEnum(CountingMode)
  countingMode?: CountingMode;

  @IsOptional()
  @IsString()
  simulationType?: string;
}

