import 'dotenv/config';

import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../../src/generated/prisma/client';

import {
  hashPassword,
  isValidAdminPassword,
} from '../../src/modules/auth/security/password';

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  const password = process.env.ADMIN_PASSWORD;

  const firstName = process.env.ADMIN_FIRST_NAME?.trim() || 'AETHER';

  const lastName = process.env.ADMIN_LAST_NAME?.trim() || 'Administrator';

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required.');
  }

  const database = new URL(databaseUrl);

  const isLocalDevelopment =
    process.env.NODE_ENV === 'development' &&
    ['localhost', '127.0.0.1', '[::1]'].includes(database.hostname) &&
    database.pathname === '/aether_audio';

  const isProductionBootstrap =
    process.env.NODE_ENV === 'production' &&
    process.env.ALLOW_PRODUCTION_ADMIN_CREATE === 'true';

  if (!isLocalDevelopment && !isProductionBootstrap) {
    throw new Error(
      'Administrator creation requires local development or explicit production bootstrap approval.',
    );
  }

  if (email === 'admin@aether.demo') {
    throw new Error(
      'The demo administrator is reserved for local development.',
    );
  }

  if (
    !email ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new Error('A valid ADMIN_EMAIL is required.');
  }

  if (!password || !isValidAdminPassword(password)) {
    throw new Error(
      'ADMIN_PASSWORD must contain between 12 and 128 characters.',
    );
  }

  if (firstName.length > 100 || lastName.length > 100) {
    throw new Error('Administrator names cannot exceed 100 characters.');
  }

  const adapter = new PrismaPg({
    connectionString: databaseUrl,
  });

  const prisma = new PrismaClient({
    adapter,
  });

  try {
    await prisma.$connect();

    const existing = await prisma.administrator.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      throw new Error(
        'An administrator with this email already exists. No changes were made.',
      );
    }

    const passwordHash = await hashPassword(password);

    const administrator = await prisma.administrator.create({
      data: {
        email,
        firstName,
        lastName,
        passwordHash,
        role: 'SUPER_ADMIN',
        isActive: true,
      },

      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    console.log('Administrator created successfully.');

    console.table(administrator);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : 'Administrator creation failed.',
  );

  process.exitCode = 1;
});
