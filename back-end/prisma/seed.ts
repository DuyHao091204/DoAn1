import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.systemConfig.upsert({
    where: { key: 'profit_rate' },
    update: {
      value: '30',
      type: 'number',
    },
    create: {
      key: 'profit_rate',
      value: '30',
      type: 'number',
    },
  });

  console.log('✅ Seeded system config: profit_rate');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
