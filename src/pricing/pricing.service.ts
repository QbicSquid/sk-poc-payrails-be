import { Injectable } from '@nestjs/common';

@Injectable()
export class PricingService {
  getPricingInfo() {
    return {
      currency: 'USD',
      updatedAt: new Date().toISOString(),
      items: [
        { code: 'REPORT_BASIC', amount: 1000, description: 'Basic report processing' },
        { code: 'REPORT_PREMIUM', amount: 2500, description: 'Premium report with exports' },
      ],
    };
  }
}

