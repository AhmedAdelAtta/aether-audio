import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../../src/generated/prisma/client';

import { hashPassword } from '../../src/modules/auth/security/password';

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;

  if (process.env.NODE_ENV !== 'development') {
    throw new Error(
      'Demo administrator creation is restricted to development.',
    );
  }

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required.');
  }

  const database = new URL(databaseUrl);

  if (
    !['localhost', '127.0.0.1', '[::1]'].includes(database.hostname) ||
    database.pathname !== '/aether_audio'
  ) {
    throw new Error(
      'Demo administrator creation requires the local AETHER database.',
    );
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({
      connectionString: databaseUrl,
    }),
  });

  try {
    await prisma.$connect();

    const email = 'admin@aether.demo';
    const passwordHash = await hashPassword('1234', true);
    const now = new Date();

    await prisma.$transaction(async (transaction) => {
      const administrator = await transaction.administrator.upsert({
        where: { email },

        create: {
          email,
          firstName: 'Demo',
          lastName: 'Administrator',
          passwordHash,
          role: 'SUPER_ADMIN',
          isActive: true,
        },

        update: {
          firstName: 'Demo',
          lastName: 'Administrator',
          passwordHash,
          passwordChangedAt: now,
          role: 'SUPER_ADMIN',
          isActive: true,
        },
      });

      await transaction.administratorSession.updateMany({
        where: {
          administratorId: administrator.id,
          revokedAt: null,
        },
        data: {
          revokedAt: now,
        },
      });
    });

    console.log('');
    console.log('================================');
    console.log('AETHER demo administrator ready');
    console.log('================================');
    console.log('Username: admin');
    console.log('Password: 1234');
    console.log('Dashboard: http://localhost:5174');
    console.log('================================');
    console.log('');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error
      ? error.message
      : 'Demo administrator creation failed.',
  );

  process.exitCode = 1;
});
