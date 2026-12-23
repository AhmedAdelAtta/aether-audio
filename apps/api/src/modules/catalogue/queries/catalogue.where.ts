import type { Prisma } from '../../../generated/prisma/client';

export function publicProductWhere(
  now: Date = new Date(),
): Prisma.ProductWhereInput {
  return {
    status: 'ACTIVE',

    publishedAt: {
      lte: now,
    },

    category: {
      isActive: true,
    },
  };
}

export function publicVariantWhere(): Prisma.ProductVariantWhereInput {
  return {
    isActive: true,

    finish: {
      isActive: true,
    },

    material: {
      isActive: true,
    },
  };
}
