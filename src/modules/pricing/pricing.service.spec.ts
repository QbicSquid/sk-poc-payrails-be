import { PricingService } from './pricing.service';
import { CountingMode } from '@prisma/client';

describe('PricingService', () => {
  const basePricing = {
    platformFee: 100,
    monthlyFee: 500,
    perSimulationCost: 10,
    countingMode: CountingMode.AT_LEAST_ONE,
    qualifiedThreshold: 0,
    simulationType: null,
  };

  const createService = (prismaMock: any) => new PricingService(prismaMock);

  it('counts distinct users with at least one attempt and applies defaults', async () => {
    const prisma = {
      companyPricing: { findUnique: jest.fn().mockResolvedValue(null) },
      attempt: {
        findMany: jest
          .fn()
          .mockResolvedValue([{ userId: 'u1' }, { userId: 'u2' }]),
      },
    };
    const service = createService(prisma);
    const result = await service.calculatePricing({ companyId: 'c1' });

    expect(result.countedCandidates).toBe(2);
    expect(result.platformFee).toBe(basePricing.platformFee);
    expect(result.monthlyFee).toBe(basePricing.monthlyFee);
    expect(result.perSimulationCost).toBe(basePricing.perSimulationCost);
    expect(result.total).toBe(100 + 500 + 10 * 2);
  });

  it('counts completed-all per role', async () => {
    const prisma = {
      companyPricing: {
        findUnique: jest.fn().mockResolvedValue({
          platformFee: 1,
          monthlyFee: 2,
          perSimulationCost: 3,
          countingMode: CountingMode.COMPLETED_ALL,
          qualifiedThreshold: 0,
          simulationType: null,
        }),
      },
      simulation: {
        findMany: jest.fn().mockResolvedValue([{ id: 's1' }, { id: 's2' }]),
      },
      attempt: {
        findMany: jest.fn().mockResolvedValue([
          { userId: 'u1', simulationId: 's1' },
          { userId: 'u1', simulationId: 's2' },
          { userId: 'u2', simulationId: 's1' },
        ]),
      },
    };
    const service = createService(prisma);
    const result = await service.calculatePricing({
      companyId: 'c1',
      roleId: 'r1',
    });

    expect(result.countedCandidates).toBe(1);
    expect(result.total).toBe(1 + 2 + 3 * 1);
  });

  it('counts qualified attempts by score threshold', async () => {
    const prisma = {
      companyPricing: {
        findUnique: jest.fn().mockResolvedValue({
          platformFee: 0,
          monthlyFee: 0,
          perSimulationCost: 5,
          countingMode: CountingMode.QUALIFIED,
          qualifiedThreshold: 70,
          simulationType: null,
        }),
      },
      attempt: {
        findMany: jest
          .fn()
          .mockResolvedValue([{ userId: 'u1' }, { userId: 'u2' }]),
      },
    };
    const service = createService(prisma);
    const result = await service.calculatePricing({ companyId: 'c1' });
    expect(result.countedCandidates).toBe(2);
    expect(result.total).toBe(10); // 5 * 2
  });
});
