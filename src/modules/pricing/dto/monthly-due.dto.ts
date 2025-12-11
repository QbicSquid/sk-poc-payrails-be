import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class MonthlyDueDto {
  @IsString()
  companyId: string;

  @IsInt()
  @Min(1970)
  year: number;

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

