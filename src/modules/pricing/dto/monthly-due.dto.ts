import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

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
  @IsString()
  simulationType?: string;
}

