import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class PaymentService {
  private readonly stripe: Stripe;
  private readonly priceId?: string;

  constructor(private readonly config: ConfigService) {
    const secretKey = this.config.get<string>('STRIPE_SECRET_KEY');
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY is not set');
    }
    this.priceId = this.config.get<string>('STRIPE_PRICE_ID');

    this.stripe = new Stripe(secretKey, {
      apiVersion: '2025-11-17.clover',
    });
  }

  async createCheckoutSession(params: { successUrl: string; cancelUrl: string }) {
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

  verifyWebhook(payload: Buffer, signature?: string) {
    const webhookSecret = this.config.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) {
      throw new Error('STRIPE_WEBHOOK_SECRET is not set');
    }
    if (!signature) {
      throw new Error('Missing Stripe-Signature header');
    }
    return this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  }
}

