import { PricingService } from './pricing.service';
import { PaymentType } from '@prisma/client';
import { CountingMode } from '@prisma/client';

describe('PricingService payments', () => {
  const prisma = {
    payment: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
    attempt: {
      findMany: jest.fn(),
    },
    companyPricing: {
      findUnique: jest.fn().mockResolvedValue({
        platformFee: 100,
        monthlyFee: 500,
        perSimulationCost: 10,
        countingMode: CountingMode.AT_LEAST_ONE,
        qualifiedThreshold: 0,
        simulationType: null,
      }),
    },
    simulation: {
      findMany: jest.fn(),
    },
  };

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('records a monthly payment and requires year/month', async () => {
    const service = new PricingService(prisma as any);
    prisma.payment.create.mockResolvedValue({ id: 'p1' });

    await expect(
      service.recordPayment({
        companyId: 'c1',
        type: PaymentType.MONTHLY,
        amount: 100,
        year: 2025,
        month: 12,
      }),
    ).resolves.toEqual({ id: 'p1' });

    expect(prisma.payment.create).toHaveBeenCalledWith({
      data: {
        companyId: 'c1',
        type: PaymentType.MONTHLY,
        year: 2025,
        month: 12,
        amount: 100,
      },
    });
  });

  it('throws if monthly payment missing year/month', async () => {
    const service = new PricingService(prisma as any);
    await expect(
      service.recordPayment({
        companyId: 'c1',
        type: PaymentType.MONTHLY,
        amount: 100,
      } as any),
    ).rejects.toThrow('year and month are required for MONTHLY payments');
  });

  it('lists payments with optional filters', async () => {
    const service = new PricingService(prisma as any);
    prisma.payment.findMany.mockResolvedValue([{ id: 'p1' }]);

    const res = await service.listPayments('c1', 2025, 1, PaymentType.MONTHLY);
    expect(res).toEqual([{ id: 'p1' }]);
    expect(prisma.payment.findMany).toHaveBeenCalledWith({
      where: {
        companyId: 'c1',
        year: 2025,
        month: 1,
        type: PaymentType.MONTHLY,
      },
      orderBy: [{ year: 'desc' }, { month: 'desc' }, { createdAt: 'desc' }],
    });
  });

  it('checks isPaid for monthly and requires year/month', async () => {
    const service = new PricingService(prisma as any);
    prisma.payment.findUnique.mockResolvedValue({ id: 'p1' });

    const res = await service.isPaid('c1', PaymentType.MONTHLY, 2025, 1);
    expect(res).toEqual({ paid: true });
    expect(prisma.payment.findUnique).toHaveBeenCalledWith({
      where: {
        companyId_type_year_month: {
          companyId: 'c1',
          type: PaymentType.MONTHLY,
          year: 2025,
          month: 1,
        },
      },
    });
  });

  it('throws if isPaid monthly missing year/month', async () => {
    const service = new PricingService(prisma as any);
    await expect(service.isPaid('c1', PaymentType.MONTHLY)).rejects.toThrow(
      'year and month are required for MONTHLY payments',
    );
  });

  it('computes monthly due with unpaid platform/monthly and consumption', async () => {
    const service = new PricingService(prisma as any);
    prisma.payment.findUnique.mockResolvedValueOnce(null); // platform
    prisma.payment.findUnique.mockResolvedValueOnce(null); // monthly
    prisma.attempt.findMany.mockResolvedValue([
      { userId: 'u1' },
      { userId: 'u2' },
    ]);

    const res = await service.getMonthlyDue({
      companyId: 'c1',
      year: 2025,
      month: 1,
    });

    expect(res.platformFeeDue).toBe(100);
    expect(res.monthlyFeeDue).toBe(500);
    expect(res.consumptionFee).toBe(20); // 2 users * 10
    expect(res.total).toBe(620);
  });

  it('computes monthly due with platform/monthly already paid', async () => {
    const service = new PricingService(prisma as any);
    prisma.payment.findUnique
      .mockResolvedValueOnce({ id: 'plat' }) // platform
      .mockResolvedValueOnce({ id: 'month' }); // monthly
    prisma.attempt.findMany.mockResolvedValue([{ userId: 'u1' }]);

    const res = await service.getMonthlyDue({
      companyId: 'c1',
      year: 2025,
      month: 1,
    });

    expect(res.platformFeeDue).toBe(0);
    expect(res.monthlyFeeDue).toBe(0);
    expect(res.total).toBe(10);
  });
});
