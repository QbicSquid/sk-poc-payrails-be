import type { Request, Response } from 'express';
import {
  Body,
  Controller,
  Headers,
  HttpCode,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreateCheckoutDto } from './dto/create-checkout.dto';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto';
import { CreatePaymentRecordDto } from './dto/create-payment-record.dto';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('intent')
  createPaymentIntent(@Body() body: CreatePaymentIntentDto) {
    return this.paymentService.createPaymentIntent(body);
  }

  @Post('record')
  createPaymentRecord(@Body() body: CreatePaymentRecordDto) {
    return this.paymentService.createPaymentRecord(body);
  }

  @Post('checkout')
  createCheckout(@Body() body: CreateCheckoutDto) {
    return this.paymentService.createCheckoutSession(body);
  }

  @Post('webhook')
  @HttpCode(200)
  async handleWebhook(
    @Req() req: Request,
    @Res() res: Response,
    @Headers('stripe-signature') sig?: string,
  ) {
    try {
      const reqWithRaw = req as Request & { rawBody?: Buffer };
      const candidate = reqWithRaw.rawBody ?? req.body;
      const rawBody = Buffer.isBuffer(candidate)
        ? candidate
        : typeof candidate === 'string'
          ? Buffer.from(candidate)
          : Buffer.from([]);
      const event = this.paymentService.verifyWebhook(rawBody, sig);
      const result = await this.paymentService.handleWebhookEvent(event);
      res.send({ received: true, type: event.type, result });
    } catch (err) {
      res.status(400).send({ error: (err as Error).message });
    }
  }
}
