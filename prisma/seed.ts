import { PrismaClient, CountingMode } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const companies = [
    {
      id: 'c-demo',
      name: 'Demo Company',
      platformFee: 100,
      monthlyFee: 500,
      perSimulationCost: 10,
      countingMode: CountingMode.AT_LEAST_ONE,
      qualifiedThreshold: 70,
      simulationType: 'DEFAULT',
      roles: [
        {
          id: 'r-demo',
          name: 'Demo Role',
          simulations: [
            { id: 'sim-a', name: 'Simulation A', type: 'DEFAULT', costPerAttempt: 12 },
            { id: 'sim-b', name: 'Simulation B', type: 'EMAIL', costPerAttempt: 15 },
          ],
        },
      ],
      users: ['alice', 'bob', 'charlie'],
      attempts: [
        { id: 'att-1', user: 'alice', sim: 'sim-a', score: 85, completed: true },
        { id: 'att-2', user: 'alice', sim: 'sim-b', score: 90, completed: true },
        { id: 'att-3', user: 'bob', sim: 'sim-a', score: 65, completed: false },
        { id: 'att-4', user: 'charlie', sim: 'sim-a', score: 72, completed: true },
      ],
    },
    {
      id: 'c-aurora',
      name: 'Aurora Labs',
      platformFee: 150,
      monthlyFee: 400,
      perSimulationCost: 8,
      countingMode: CountingMode.COMPLETED_ALL,
      qualifiedThreshold: 75,
      simulationType: null,
      roles: [
        {
          id: 'r-aurora-1',
          name: 'Data Analyst',
          simulations: [
            { id: 'sim-aur-1', name: 'SQL Challenge', type: 'DEFAULT', costPerAttempt: 10 },
            { id: 'sim-aur-2', name: 'Dashboard Build', type: 'DEFAULT', costPerAttempt: 14 },
          ],
        },
      ],
      users: ['dana', 'ed', 'frank'],
      attempts: [
        { id: 'att-aur-1', user: 'dana', sim: 'sim-aur-1', score: 80, completed: true },
        { id: 'att-aur-2', user: 'dana', sim: 'sim-aur-2', score: 78, completed: true },
        { id: 'att-aur-3', user: 'ed', sim: 'sim-aur-1', score: 60, completed: true },
      ],
    },
    {
      id: 'c-nova',
      name: 'Nova Tech',
      platformFee: 200,
      monthlyFee: 300,
      perSimulationCost: 12,
      countingMode: CountingMode.QUALIFIED,
      qualifiedThreshold: 70,
      simulationType: null,
      roles: [
        {
          id: 'r-nova-1',
          name: 'Support Engineer',
          simulations: [
            { id: 'sim-nova-1', name: 'Voice Support', type: 'VOICE', costPerAttempt: 18 },
            { id: 'sim-nova-2', name: 'Email Support', type: 'EMAIL', costPerAttempt: 16 },
          ],
        },
      ],
      users: ['gina', 'hank', 'ivan'],
      attempts: [
        { id: 'att-nova-1', user: 'gina', sim: 'sim-nova-1', score: 72, completed: true },
        { id: 'att-nova-2', user: 'hank', sim: 'sim-nova-2', score: 68, completed: true },
        { id: 'att-nova-3', user: 'ivan', sim: 'sim-nova-1', score: 77, completed: true },
      ],
    },
    {
      id: 'c-orion',
      name: 'Orion Systems',
      platformFee: 120,
      monthlyFee: 450,
      perSimulationCost: 9,
      countingMode: CountingMode.AT_LEAST_ONE,
      qualifiedThreshold: 65,
      simulationType: null,
      roles: [
        {
          id: 'r-orion-1',
          name: 'QA Specialist',
          simulations: [
            { id: 'sim-orion-1', name: 'Functional QA', type: 'DEFAULT', costPerAttempt: 11 },
            { id: 'sim-orion-2', name: 'Performance QA', type: 'DEFAULT', costPerAttempt: 13 },
          ],
        },
      ],
      users: ['jill', 'ken', 'luis'],
      attempts: [
        { id: 'att-orion-1', user: 'jill', sim: 'sim-orion-1', score: 81, completed: true },
        { id: 'att-orion-2', user: 'ken', sim: 'sim-orion-1', score: 50, completed: false },
        { id: 'att-orion-3', user: 'luis', sim: 'sim-orion-2', score: 73, completed: true },
      ],
    },
  ];

  for (const c of companies) {
    const company = await prisma.company.upsert({
      where: { id: c.id },
      update: {},
      create: { id: c.id, name: c.name },
    });

    await prisma.companyPricing.upsert({
      where: { companyId: company.id },
      update: {},
      create: {
        companyId: company.id,
        platformFee: c.platformFee,
        monthlyFee: c.monthlyFee,
        perSimulationCost: c.perSimulationCost,
        countingMode: c.countingMode,
        qualifiedThreshold: c.qualifiedThreshold,
        simulationType: c.simulationType,
      },
    });

    for (const role of c.roles) {
      const roleRec = await prisma.role.upsert({
        where: { id: role.id },
        update: {},
        create: {
          id: role.id,
          name: role.name,
          companyId: company.id,
        },
      });

      await prisma.campaign.upsert({
        where: { id: `camp-${role.id}` },
        update: {},
        create: {
          id: `camp-${role.id}`,
          name: `${role.name} Campaign`,
          companyId: company.id,
          roleId: roleRec.id,
        },
      });

      for (const sim of role.simulations) {
        await prisma.simulation.upsert({
          where: { id: sim.id },
          update: {},
          create: {
            id: sim.id,
            name: sim.name,
            type: sim.type,
            costPerAttempt: sim.costPerAttempt,
            roleId: roleRec.id,
          },
        });
      }
    }

    const userRecords = await Promise.all(
      c.users.map((name) =>
        prisma.user.upsert({
          where: { id: `u-${c.id}-${name}` },
          update: {},
          create: {
            id: `u-${c.id}-${name}`,
            email: `${name}@${c.id}.example.com`,
            name,
            companyId: company.id,
          },
        }),
      ),
    );
    const userIdMap = Object.fromEntries(userRecords.map((u) => [u.name, u.id]));

    const simIdMap = Object.fromEntries(
      c.roles.flatMap((r) => r.simulations.map((s) => [s.id, s.id])),
    );

    await prisma.attempt.createMany({
      data: c.attempts.map((a) => ({
        id: a.id,
        userId: userIdMap[a.user],
        simulationId: simIdMap[a.sim],
        score: a.score,
        completed: a.completed,
      })),
      skipDuplicates: true,
    });
  }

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

