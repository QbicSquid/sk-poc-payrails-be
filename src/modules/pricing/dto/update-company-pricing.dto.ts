import { PartialType } from '@nestjs/mapped-types';
import { CreateCompanyPricingDto } from './create-company-pricing.dto';

export class UpdateCompanyPricingDto extends PartialType(
  CreateCompanyPricingDto,
) {}
