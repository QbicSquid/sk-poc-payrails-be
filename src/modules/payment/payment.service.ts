import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto';
import { PaymentType, Prisma } from '@prisma/client';
import { CreatePaymentRecordDto } from './dto/create-payment-record.dto';

@Injectable()
export class PaymentService {
  private readonly stripe: Stripe;
  private readonly priceId?: string;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const secretKey = this.config.get<string>('STRIPE_SECRET_KEY');
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY is not set');
    }
    this.priceId = this.config.get<string>('STRIPE_PRICE_ID');

    this.stripe = new Stripe(secretKey, {
      apiVersion: '2025-11-17.clover',
    });
  }

  async createPaymentIntent(dto: CreatePaymentIntentDto) {
    const currency = dto.currency ?? 'usd';
    const amountInCents = Math.round(dto.amount * 100);
    if (amountInCents <= 0) {
      throw new Error('Amount must be greater than zero');
    }

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: amountInCents,
      currency,
      description: dto.description,
      receipt_email: dto.receiptEmail,
      metadata: {
        companyId: dto.companyId,
        type: PaymentType.MONTHLY.toString(),
        year: dto.year ? dto.year.toString() : '',
        month: dto.month ? dto.month.toString() : '',
      },
      automatic_payment_methods: { enabled: true },
    });

    return {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    };
  }

  async createCheckoutSession(params: {
    successUrl: string;
    cancelUrl: string;
  }) {
    if (!this.priceId) {
      throw new Error('STRIPE_PRICE_ID is not set');
    }

    const session = await this.stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          price: this.priceId,
          quantity: 1,
        },
      ],
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
    });
    return { id: session.id, url: session.url };
  }

  async createPaymentRecord(dto: CreatePaymentRecordDto) {
    const type = dto.type ?? PaymentType.MONTHLY;
    const amountDecimal = new Prisma.Decimal(dto.amount.toFixed(2));

    return this.prisma.payment.upsert({
      where: {
        companyId_type_year_month: {
          companyId: dto.companyId,
          type,
          year: dto.year,
          month: dto.month,
        },
      },
      update: {
        amount: amountDecimal,
        paidAt: new Date(),
        paymentIntentId: dto.paymentIntentId,
      },
      create: {
        companyId: dto.companyId,
        type,
        year: dto.year,
        month: dto.month,
        amount: amountDecimal,
        paymentIntentId: dto.paymentIntentId,
      },
    });
  }

  verifyWebhook(payload: Buffer, signature?: string) {
    const webhookSecret = this.config.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) {
      throw new Error('STRIPE_WEBHOOK_SECRET is not set');
    }
    if (!signature) {
      throw new Error('Missing Stripe-Signature header');
    }
    return this.stripe.webhooks.constructEvent(
      payload,
      signature,
      webhookSecret,
    );
  }

  async handleWebhookEvent(event: Stripe.Event) {
    if (event.type === 'payment_intent.succeeded') {
      const intent = event.data.object;
      const meta = intent.metadata ?? {};
      const companyId = meta.companyId;
      if (!companyId) {
        return { skipped: true, reason: 'missing companyId metadata' };
      }

      const typeFromMeta = PaymentType.MONTHLY;
      const yearMeta = meta.year ? Number(meta.year) : null;
      const monthMeta = meta.month ? Number(meta.month) : null;

      const now = new Date();
      const year =
        typeFromMeta === PaymentType.MONTHLY
          ? (yearMeta ?? now.getUTCFullYear())
          : 0;
      const month =
        typeFromMeta === PaymentType.MONTHLY
          ? (monthMeta ?? now.getUTCMonth() + 1)
          : 0;

      const amount = (intent.amount_received ?? intent.amount ?? 0) / 100;
      const amountDecimal = new Prisma.Decimal(amount.toFixed(2));

      await this.prisma.payment.upsert({
        where: {
          companyId_type_year_month: {
            companyId,
            type: typeFromMeta,
            year,
            month,
          },
        },
        update: {
          amount: amountDecimal,
          paidAt: new Date(),
          paymentIntentId: intent.id,
        },
        create: {
          companyId,
          type: typeFromMeta,
          year,
          month,
          amount: amountDecimal,
          paymentIntentId: intent.id,
        },
      });

      return { handled: true, type: event.type, companyId };
    }

    return { handled: false, type: event.type };
  }
}
