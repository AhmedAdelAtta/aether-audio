import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../src/generated/prisma/client';

import { seedCatalogue } from './seeds/catalogue.seed';

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('DATABASE_URL is not configured.');
  }

  const databaseUrl = new URL(connectionString);

  const isLocalDatabase = ['localhost', '127.0.0.1', '[::1]'].includes(
    databaseUrl.hostname,
  );

  if (
    process.env.NODE_ENV !== 'development' ||
    !isLocalDatabase ||
    databaseUrl.pathname !== '/aether_audio'
  ) {
    throw new Error(
      'Development seeding is restricted to the local AETHER database.',
    );
  }

  const adapter = new PrismaPg({
    connectionString,
  });

  const prisma = new PrismaClient({
    adapter,
  });

  try {
    await prisma.$connect();

    console.log('==============================');
    console.log('AETHER database seeding');
    console.log('==============================');

    await seedCatalogue(prisma);

    const [
      categoryCount,
      productCount,
      finishCount,
      materialCount,
      variantCount,
      specificationCount,
      inventoryCount,
      movementCount,
    ] = await Promise.all([
      prisma.category.count(),
      prisma.product.count(),
      prisma.finish.count(),
      prisma.material.count(),
      prisma.productVariant.count(),
      prisma.productSpecification.count(),
      prisma.inventory.count(),
      prisma.stockMovement.count(),
    ]);

    console.log('\nDatabase summary:');

    console.table({
      Categories: categoryCount,
      Products: productCount,
      Finishes: finishCount,
      Materials: materialCount,
      Variants: variantCount,
      Specifications: specificationCount,
      Inventory: inventoryCount,
      StockMovements: movementCount,
    });

    console.log('Database seeding successful.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error('Database seeding failed:', error);
  process.exitCode = 1;
});
