import { PrismaClient, CountingMode } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Company
  const company = await prisma.company.upsert({
    where: { id: 'c-demo' },
    update: {},
    create: {
      id: 'c-demo',
      name: 'Demo Company',
    },
  });

  // Pricing defaults for the company
  await prisma.companyPricing.upsert({
    where: { companyId: company.id },
    update: {},
    create: {
      companyId: company.id,
      platformFee: 100,
      monthlyFee: 500,
      perSimulationCost: 10,
      countingMode: CountingMode.AT_LEAST_ONE,
      qualifiedThreshold: 70,
      simulationType: 'DEFAULT',
    },
  });

  // Roles
  const role = await prisma.role.upsert({
    where: { id: 'r-demo' },
    update: {},
    create: {
      id: 'r-demo',
      name: 'Demo Role',
      companyId: company.id,
    },
  });

  // Campaign
  await prisma.campaign.upsert({
    where: { id: 'camp-demo' },
    update: {},
    create: {
      id: 'camp-demo',
      name: 'Demo Campaign',
      companyId: company.id,
      roleId: role.id,
    },
  });

  // Users
  const users = await Promise.all(
    ['alice', 'bob', 'charlie'].map((name, idx) =>
      prisma.user.upsert({
        where: { id: `u-${name}` },
        update: {},
        create: {
          id: `u-${name}`,
          email: `${name}@example.com`,
          name,
          companyId: company.id,
        },
      }),
    ),
  );

  // Simulations
  const sims = await Promise.all(
    ['sim-a', 'sim-b'].map((id, idx) =>
      prisma.simulation.upsert({
        where: { id },
        update: {},
        create: {
          id,
          name: `Simulation ${idx + 1}`,
          type: 'DEFAULT',
          roleId: role.id,
        },
      }),
    ),
  );

  // Attempts (some completed, some qualified)
  await prisma.attempt.createMany({
    data: [
      {
        id: 'att-1',
        userId: users[0].id,
        simulationId: sims[0].id,
        score: 85,
        completed: true,
      },
      {
        id: 'att-2',
        userId: users[0].id,
        simulationId: sims[1].id,
        score: 90,
        completed: true,
      },
      {
        id: 'att-3',
        userId: users[1].id,
        simulationId: sims[0].id,
        score: 65,
        completed: false,
      },
      {
        id: 'att-4',
        userId: users[2].id,
        simulationId: sims[0].id,
        score: 72,
        completed: true,
      },
    ],
    skipDuplicates: true,
  });

  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

