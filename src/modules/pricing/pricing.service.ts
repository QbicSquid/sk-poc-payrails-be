import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CalculatePricingDto } from './dto/calculate-pricing.dto';
import { CountingMode } from '@prisma/client';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { PaymentType } from '@prisma/client';
import { MonthlyDueDto } from './dto/monthly-due.dto';
import { CreateCompanyPricingDto } from './dto/create-company-pricing.dto';
import { UpdateCompanyPricingDto } from './dto/update-company-pricing.dto';
import { UpdateSimulationCostDto } from './dto/update-simulation-cost.dto';

const DEFAULT_PLATFORM_FEE = 100;
const DEFAULT_MONTHLY_FEE = 500;
const DEFAULT_PER_SIMULATION_COST = 10;
const DEFAULT_COUNTING_MODE = CountingMode.AT_LEAST_ONE;

@Injectable()
export class PricingService {
  constructor(private readonly prisma: PrismaService) {}

  async recordPayment(dto: CreatePaymentDto) {
    if (
      dto.type === PaymentType.MONTHLY &&
      (dto.year === undefined || dto.month === undefined)
    ) {
      throw new BadRequestException(
        'year and month are required for MONTHLY payments',
      );
    }

    const payment = await this.prisma.payment.create({
      data: {
        companyId: dto.companyId,
        type: dto.type,
        year: dto.year,
        month: dto.month,
        amount: dto.amount,
      },
    });
    return payment;
  }

  async listPayments(
    companyId: string,
    year?: number,
    month?: number,
    type?: PaymentType,
  ) {
    return this.prisma.payment.findMany({
      where: {
        companyId,
        ...(year ? { year } : {}),
        ...(month ? { month } : {}),
        ...(type ? { type } : {}),
      },
      orderBy: [{ year: 'desc' }, { month: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async isPaid(
    companyId: string,
    type: PaymentType,
    year?: number,
    month?: number,
  ) {
    if (
      type === PaymentType.MONTHLY &&
      (year === undefined || month === undefined)
    ) {
      throw new BadRequestException(
        'year and month are required for MONTHLY payments',
      );
    }
    const existing = await this.prisma.payment.findUnique({
      where: {
        companyId_type_year_month: {
          companyId,
          type,
          year: type === PaymentType.MONTHLY ? (year ?? 0) : 0,
          month: type === PaymentType.MONTHLY ? (month ?? 0) : 0,
        },
      },
    });
    return { paid: !!existing };
  }

  async calculatePricing(params: CalculatePricingDto) {
    const { companyId, roleId, simulationType } = params;

    const pricing = await this.prisma.companyPricing.findUnique({
      where: { companyId },
    });

    const platformFee = Number(pricing?.platformFee ?? DEFAULT_PLATFORM_FEE);
    const monthlyFee = Number(pricing?.monthlyFee ?? DEFAULT_MONTHLY_FEE);
    const perSimulationCost = Number(
      pricing?.perSimulationCost ?? DEFAULT_PER_SIMULATION_COST,
    );
    const countingMode = pricing?.countingMode ?? DEFAULT_COUNTING_MODE;
    const qualifiedThreshold = pricing?.qualifiedThreshold ?? 0;
    const simulationTypeFilter = pricing?.simulationType ?? simulationType;

    const candidateCounts = await this.countCandidates({
      companyId,
      roleId,
      countingMode,
      qualifiedThreshold,
      simulationType: simulationTypeFilter,
    });

    const consumptionFee = perSimulationCost * candidateCounts.count;
    const consumptionCost = perSimulationCost * candidateCounts.totalAttempts;
    const total = platformFee + monthlyFee + consumptionFee;

    return {
      companyId,
      roleId: roleId ?? null,
      countingMode,
      platformFee,
      monthlyFee,
      perSimulationCost,
      simulationType: simulationTypeFilter ?? null,
      countedCandidates: candidateCounts.count,
      countedCandidatesBreakdown: candidateCounts,
      consumptionFee,
      consumptionCost,
      total,
      qualifiedThreshold:
        countingMode === CountingMode.QUALIFIED ? qualifiedThreshold : null,
      usedDefaults: pricing ? false : true,
      timestamp: new Date().toISOString(),
    };
  }

  // CompanyPricing CRUD
  async createCompanyPricing(dto: CreateCompanyPricingDto) {
    return this.prisma.companyPricing.create({ data: dto });
  }

  async getCompanyPricing(companyId: string) {
    if (!companyId) {
      throw new BadRequestException('companyId is required');
    }
    return this.prisma.companyPricing.findUnique({ where: { companyId } });
  }

  async listCompanyPricing() {
    return this.prisma.companyPricing.findMany({
      select: { companyId: true },
    });
  }

  async updateCompanyPricing(companyId: string, dto: UpdateCompanyPricingDto) {
    return this.prisma.companyPricing.update({
      where: { companyId },
      data: dto,
    });
  }

  async deleteCompanyPricing(companyId: string) {
    return this.prisma.companyPricing.delete({ where: { companyId } });
  }

  async listSimulations() {
    return this.prisma.simulation.findMany({
      include: {
        role: {
          select: {
            id: true,
            companyId: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateSimulationCost(
    simulationId: string,
    dto: UpdateSimulationCostDto,
  ) {
    return this.prisma.simulation.update({
      where: { id: simulationId },
      data: {
        costPerAttempt: dto.costPerAttempt,
      },
    });
  }

  async getMonthlyDue(params: MonthlyDueDto) {
    const {
      companyId,
      roleId,
      simulationType,
      year,
      month,
      countingMode: overrideMode,
    } = params;

    const start = new Date(Date.UTC(year, month - 1, 1));
    const end = new Date(Date.UTC(year, month, 1));

    const pricing = await this.prisma.companyPricing.findUnique({
      where: { companyId },
    });

    const platformFee = Number(pricing?.platformFee ?? DEFAULT_PLATFORM_FEE);
    const monthlyFee = Number(pricing?.monthlyFee ?? DEFAULT_MONTHLY_FEE);
    const perSimulationCost = Number(
      pricing?.perSimulationCost ?? DEFAULT_PER_SIMULATION_COST,
    );
    const countingMode =
      overrideMode ?? pricing?.countingMode ?? DEFAULT_COUNTING_MODE;
    const qualifiedThreshold = pricing?.qualifiedThreshold ?? 0;
    const simulationTypeFilter = pricing?.simulationType ?? simulationType;

    const candidateCounts = await this.countCandidates({
      companyId,
      roleId,
      countingMode,
      qualifiedThreshold,
      simulationType: simulationTypeFilter,
      dateFrom: start,
      dateTo: end,
    });

    // Check payments
    const platformPaid = await this.prisma.payment.findUnique({
      where: {
        companyId_type_year_month: {
          companyId,
          type: PaymentType.PLATFORM,
          year: 0,
          month: 0,
        },
      },
    });

    const monthlyPaid = await this.prisma.payment.findUnique({
      where: {
        companyId_type_year_month: {
          companyId,
          type: PaymentType.MONTHLY,
          year,
          month,
        },
      },
    });

    const platformFeeDue = platformPaid ? 0 : platformFee;
    const monthlyFeeDue = monthlyPaid ? 0 : monthlyFee;
    const consumptionFee = perSimulationCost * candidateCounts.count;
    const consumptionCost = perSimulationCost * candidateCounts.totalAttempts;
    const total = platformFeeDue + monthlyFeeDue + consumptionFee;

    return {
      companyId,
      roleId: roleId ?? null,
      year,
      month,
      countingMode,
      platformFeeDue,
      monthlyFeeDue,
      perSimulationCost,
      simulationType: simulationTypeFilter ?? null,
      countedCandidates: candidateCounts.count,
      countedCandidatesBreakdown: candidateCounts,
      consumptionFee,
      consumptionCost,
      total,
      qualifiedThreshold:
        countingMode === CountingMode.QUALIFIED ? qualifiedThreshold : null,
      usedDefaults: pricing ? false : true,
      timestamp: new Date().toISOString(),
    };
  }

  private async countCandidates(opts: {
    companyId: string;
    roleId?: string;
    countingMode: CountingMode;
    qualifiedThreshold: number;
    simulationType?: string | null;
    dateFrom?: Date;
    dateTo?: Date;
  }): Promise<{ count: number; totalAttempts: number }> {
    const {
      companyId,
      roleId,
      countingMode,
      qualifiedThreshold,
      simulationType,
      dateFrom,
      dateTo,
    } = opts;

    // if (countingMode === CountingMode.COMPLETED_ALL && !roleId) {
    //   throw new BadRequestException('roleId is required for COMPLETED_ALL counting mode');
    // }

    const simulationWhere = {
      role: {
        companyId,
        ...(roleId ? { id: roleId } : {}),
      },
      ...(simulationType ? { type: simulationType } : {}),
    };

    if (countingMode === CountingMode.AT_LEAST_ONE) {
      const attempts = await this.prisma.attempt.findMany({
        where: {
          simulation: simulationWhere,
          ...(dateFrom && dateTo
            ? { createdAt: { gte: dateFrom, lt: dateTo } }
            : {}),
        },
        select: { userId: true },
        distinct: ['userId'],
      });
      return { count: attempts.length, totalAttempts: attempts.length };
    }

    if (countingMode === CountingMode.QUALIFIED) {
      const attempts = await this.prisma.attempt.findMany({
        where: {
          simulation: simulationWhere,
          score: { gte: qualifiedThreshold },
          ...(dateFrom && dateTo
            ? { createdAt: { gte: dateFrom, lt: dateTo } }
            : {}),
        },
        select: { userId: true },
        distinct: ['userId'],
      });
      return { count: attempts.length, totalAttempts: attempts.length };
    }

    // COMPLETED_ALL
    const simulations = await this.prisma.simulation.findMany({
      where: simulationWhere,
      select: { id: true },
    });
    const simIds = simulations.map((s) => s.id);
    if (simIds.length === 0) return { count: 0, totalAttempts: 0 };

    const attempts = await this.prisma.attempt.findMany({
      where: {
        simulationId: { in: simIds },
        completed: true,
        ...(dateFrom && dateTo
          ? { createdAt: { gte: dateFrom, lt: dateTo } }
          : {}),
      },
      select: { userId: true, simulationId: true },
    });

    const perUser = new Map<string, Set<string>>();
    for (const a of attempts) {
      const set = perUser.get(a.userId) ?? new Set<string>();
      set.add(a.simulationId);
      perUser.set(a.userId, set);
    }

    let count = 0;
    for (const set of perUser.values()) {
      if (set.size === simIds.length) count += 1;
    }
    return { count, totalAttempts: attempts.length };
  }
}
