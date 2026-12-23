import type { Prisma } from '../../../generated/prisma/client';

export const categorySelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  imageUrl: true,
  sortOrder: true,
} satisfies Prisma.CategorySelect;

export const categorySummarySelect = {
  id: true,
  name: true,
  slug: true,
} satisfies Prisma.CategorySelect;

export const finishSelect = {
  id: true,
  name: true,
  slug: true,
  hexColor: true,
  description: true,
  sortOrder: true,
} satisfies Prisma.FinishSelect;

export const materialSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  sortOrder: true,
} satisfies Prisma.MaterialSelect;

export type CategoryRecord = Prisma.CategoryGetPayload<{
  select: typeof categorySelect;
}>;

export type CategorySummaryRecord = Prisma.CategoryGetPayload<{
  select: typeof categorySummarySelect;
}>;

export type FinishRecord = Prisma.FinishGetPayload<{
  select: typeof finishSelect;
}>;

export type MaterialRecord = Prisma.MaterialGetPayload<{
  select: typeof materialSelect;
}>;
