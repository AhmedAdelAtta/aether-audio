import type { Prisma } from '../../../generated/prisma/client';

import { productSummarySelect } from './product.select';

import { specificationSelect } from './product-detail.select';

export const comparisonSelect = {
  ...productSummarySelect,

  specifications: {
    where: {
      isComparable: true,
    },

    select: specificationSelect,

    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  },
} satisfies Prisma.ProductSelect;

export type ComparisonRecord = Prisma.ProductGetPayload<{
  select: typeof comparisonSelect;
}>;
