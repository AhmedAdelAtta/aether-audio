import type { Prisma } from '../../../generated/prisma/client';

import {
  categorySummarySelect,
  finishSelect,
  materialSelect,
} from './catalogue.select';

import { publicVariantWhere } from './catalogue.where';

export const inventorySelect = {
  quantity: true,
  reservedQuantity: true,
  lowStockThreshold: true,
  trackInventory: true,
  allowBackorder: true,
} satisfies Prisma.InventorySelect;

export const variantSelect = {
  id: true,
  sku: true,
  price: true,
  compareAtPrice: true,
  weightGrams: true,
  isDefault: true,
  sortOrder: true,

  finish: {
    select: finishSelect,
  },

  material: {
    select: materialSelect,
  },

  inventory: {
    select: inventorySelect,
  },
} satisfies Prisma.ProductVariantSelect;

export const mediaSelect = {
  id: true,
  type: true,
  url: true,
  thumbnailUrl: true,
  storageKey: true,
  altText: true,
  caption: true,
  width: true,
  height: true,
  isPrimary: true,
  sortOrder: true,

  finish: {
    select: {
      slug: true,
    },
  },
} satisfies Prisma.ProductMediaSelect;

export const productSummarySelect = {
  id: true,
  name: true,
  slug: true,
  tagline: true,
  shortDescription: true,
  basePrice: true,
  currency: true,
  isFeatured: true,
  isConfigurable: true,

  category: {
    select: categorySummarySelect,
  },

  variants: {
    where: publicVariantWhere(),
    select: variantSelect,

    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  },

  media: {
    where: {
      type: 'IMAGE',
      isPrimary: true,

      OR: [{ finishId: null }, { finish: { isActive: true } }],
    },

    select: mediaSelect,
    take: 1,
  },
} satisfies Prisma.ProductSelect;

export type InventoryRecord = Prisma.InventoryGetPayload<{
  select: typeof inventorySelect;
}>;

export type VariantRecord = Prisma.ProductVariantGetPayload<{
  select: typeof variantSelect;
}>;

export type MediaRecord = Prisma.ProductMediaGetPayload<{
  select: typeof mediaSelect;
}>;

export type ProductSummaryRecord = Prisma.ProductGetPayload<{
  select: typeof productSummarySelect;
}>;
