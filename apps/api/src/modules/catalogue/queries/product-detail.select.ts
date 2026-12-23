import type { Prisma } from '../../../generated/prisma/client';

import { productSummarySelect, mediaSelect } from './product.select';

export const specificationSelect = {
  id: true,
  key: true,
  label: true,
  group: true,
  valueType: true,
  textValue: true,
  numberValue: true,
  booleanValue: true,
  unit: true,
  isComparable: true,
  sortOrder: true,
} satisfies Prisma.ProductSpecificationSelect;

export const modelAssetSelect = {
  id: true,
  name: true,
  version: true,
  url: true,
  thumbnailUrl: true,
  mimeType: true,
  fileSize: true,
  checksum: true,
  configuration: true,
} satisfies Prisma.ModelAssetSelect;

export const productDetailSelect = {
  ...productSummarySelect,

  description: true,
  seoTitle: true,
  seoDescription: true,

  specifications: {
    select: specificationSelect,

    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  },

  media: {
    where: {
      OR: [{ finishId: null }, { finish: { isActive: true } }],
    },

    select: mediaSelect,

    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  },

  modelAssets: {
    where: {
      isActive: true,
      isConfiguratorReady: true,
    },

    select: modelAssetSelect,

    orderBy: {
      version: 'desc',
    },

    take: 1,
  },
} satisfies Prisma.ProductSelect;

export type SpecificationRecord = Prisma.ProductSpecificationGetPayload<{
  select: typeof specificationSelect;
}>;

export type ModelAssetRecord = Prisma.ModelAssetGetPayload<{
  select: typeof modelAssetSelect;
}>;

export type ProductDetailRecord = Prisma.ProductGetPayload<{
  select: typeof productDetailSelect;
}>;
