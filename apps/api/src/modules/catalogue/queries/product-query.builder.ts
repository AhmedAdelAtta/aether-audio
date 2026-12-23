import { BadRequestException } from '@nestjs/common';

import type { Prisma } from '../../../generated/prisma/client';

import type { PrismaService } from '../../database/prisma.service';

import type { ProductQueryDto } from '../dto/product-query.dto';

import { publicProductWhere, publicVariantWhere } from './catalogue.where';

export function buildProductWhere(
  query: ProductQueryDto,
  prisma: PrismaService,
): Prisma.ProductWhereInput {
  const conditions: Prisma.ProductWhereInput[] = [publicProductWhere()];

  if (
    query.minPrice !== undefined &&
    query.maxPrice !== undefined &&
    query.minPrice > query.maxPrice
  ) {
    throw new BadRequestException('minPrice cannot exceed maxPrice.');
  }

  const search = query.search?.trim();

  if (search) {
    conditions.push({
      OR: [
        {
          name: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          tagline: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          shortDescription: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          description: {
            contains: search,
            mode: 'insensitive',
          },
        },
        {
          category: {
            name: {
              contains: search,
              mode: 'insensitive',
            },
          },
        },
      ],
    });
  }

  if (query.category) {
    conditions.push({
      category: {
        slug: query.category,
        isActive: true,
      },
    });
  }

  if (query.featured !== undefined) {
    conditions.push({
      isFeatured: query.featured,
    });
  }

  if (query.configurable !== undefined) {
    conditions.push({
      isConfigurable: query.configurable,
    });
  }

  const variantConditions: Prisma.ProductVariantWhereInput[] = [
    publicVariantWhere(),
  ];

  if (query.finish) {
    variantConditions.push({
      finish: {
        slug: query.finish,
        isActive: true,
      },
    });
  }

  if (query.material) {
    variantConditions.push({
      material: {
        slug: query.material,
        isActive: true,
      },
    });
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    variantConditions.push({
      price: {
        ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),

        ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
      },
    });
  }

  const matchingVariant: Prisma.ProductVariantWhereInput = {
    AND: variantConditions,
  };

  const hasVariantFilters =
    Boolean(query.finish) ||
    Boolean(query.material) ||
    query.minPrice !== undefined ||
    query.maxPrice !== undefined;

  if (hasVariantFilters) {
    conditions.push({
      variants: {
        some: matchingVariant,
      },
    });
  }

  const immediatelyAvailableVariant: Prisma.ProductVariantWhereInput = {
    AND: [
      matchingVariant,
      {
        inventory: {
          is: {
            OR: [
              {
                trackInventory: false,
              },
              {
                trackInventory: true,

                quantity: {
                  gt: prisma.inventory.fields.reservedQuantity,
                },
              },
            ],
          },
        },
      },
    ],
  };

  if (query.inStock === true) {
    conditions.push({
      variants: {
        some: immediatelyAvailableVariant,
      },
    });
  }

  if (query.inStock === false) {
    conditions.push({
      variants: {
        none: immediatelyAvailableVariant,
      },
    });
  }

  return {
    AND: conditions,
  };
}

export function buildProductOrderBy(
  sort: ProductQueryDto['sort'],
): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case 'newest':
      return [{ publishedAt: 'desc' }, { id: 'asc' }];

    case 'price-asc':
      return [{ basePrice: 'asc' }, { id: 'asc' }];

    case 'price-desc':
      return [{ basePrice: 'desc' }, { id: 'asc' }];

    case 'name-asc':
      return [{ name: 'asc' }, { id: 'asc' }];

    case 'name-desc':
      return [{ name: 'desc' }, { id: 'asc' }];

    case 'featured':
    default:
      return [
        { isFeatured: 'desc' },
        { sortOrder: 'asc' },
        { name: 'asc' },
        { id: 'asc' },
      ];
  }
}
