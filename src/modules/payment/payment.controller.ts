import type { Request, Response } from 'express';
import { Body, Controller, Headers, HttpCode, Post, Req, Res } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreateCheckoutDto } from './dto/create-checkout.dto';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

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
      const event = this.paymentService.verifyWebhook(req.body as Buffer, sig);
      // TODO: handle event types
      res.send({ received: true, type: event.type });
    } catch (err) {
      res.status(400).send({ error: (err as Error).message });
    }
  }
}

