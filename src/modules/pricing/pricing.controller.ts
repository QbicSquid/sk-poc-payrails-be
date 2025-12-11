import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { PricingService } from './pricing.service';
import { CalculatePricingDto } from './dto/calculate-pricing.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentType } from '@prisma/client';
import { MonthlyDueDto } from './dto/monthly-due.dto';

@Controller('pricing')
export class PricingController {
  constructor(private readonly pricingService: PricingService) {}

  @Get('calculate')
  calculate(@Query() query: CalculatePricingDto) {
    return this.pricingService.calculatePricing(query);
  }

  @Get('monthly-due')
  monthlyDue(@Query() query: MonthlyDueDto) {
    return this.pricingService.getMonthlyDue({
      ...query,
      year: Number(query.year),
      month: Number(query.month),
    });
  }

  @Post('payments')
  createPayment(@Body() body: CreatePaymentDto) {
    return this.pricingService.recordPayment(body);
  }

  @Get('payments')
  listPayments(
    @Query('companyId') companyId: string,
    @Query('year') year?: string,
    @Query('month') month?: string,
    @Query('type') type?: PaymentType,
  ) {
    return this.pricingService.listPayments(
      companyId,
      year ? Number(year) : undefined,
      month ? Number(month) : undefined,
      type,
    );
  }

  @Get('payments/is-paid')
  isPaid(
    @Query('companyId') companyId: string,
    @Query('type') type: PaymentType,
    @Query('year') year?: string,
    @Query('month') month?: string,
  ) {
    return this.pricingService.isPaid(
      companyId,
      type,
      year ? Number(year) : undefined,
      month ? Number(month) : undefined,
    );
  }
}

