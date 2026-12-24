import { Injectable, NotFoundException } from '@nestjs/common';

import type {
  CatalogueProductSummary,
  CatalogueProductDetail,
  CatalogueVariant,
  CatalogueSpecification,
  CatalogueMedia,
  PaginatedResponse,
} from '@aether/shared';

import { PrismaService } from '../../database/prisma.service';

import type { ProductQueryDto } from '../dto/product-query.dto';

import { productSummarySelect } from '../queries/product.select';

import { productDetailSelect } from '../queries/product-detail.select';

import { publicProductWhere } from '../queries/catalogue.where';

import {
  buildProductWhere,
  buildProductOrderBy,
} from '../queries/product-query.builder';

import { mapProductSummary } from '../mappers/product.mapper';

import { mapProductDetail } from '../mappers/product-detail.mapper';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    query: ProductQueryDto,
  ): Promise<PaginatedResponse<CatalogueProductSummary>> {
    const { page, limit } = query;

    const where = buildProductWhere(query, this.prisma);

    const skip = (page - 1) * limit;

    const isPriceSort =
      query.sort === 'price-asc' || query.sort === 'price-desc';

    if (isPriceSort) {
      const records = await this.prisma.product.findMany({
        where,
        select: productSummarySelect,
      });

      const products = records.map(mapProductSummary);

      const direction = query.sort === 'price-asc' ? 1 : -1;

      products.sort(
        (a, b) =>
          direction * (a.defaultVariantPrice - b.defaultVariantPrice) ||
          a.id.localeCompare(b.id),
      );

      const total = products.length;
      const totalPages = Math.ceil(total / limit);

      return {
        data: products.slice(skip, skip + limit),

        meta: {
          page,
          limit,
          total,
          totalPages,

          hasNextPage: page < totalPages,

          hasPreviousPage: page > 1 && totalPages > 0,
        },
      };
    }

    const orderBy = buildProductOrderBy(query.sort);

    const [products, total] = await this.prisma.$transaction(
      [
        this.prisma.product.findMany({
          where,
          orderBy,
          skip,
          take: limit,
          select: productSummarySelect,
        }),

        this.prisma.product.count({
          where,
        }),
      ],
      {
        isolationLevel: 'RepeatableRead',
      },
    );

    const totalPages = Math.ceil(total / limit);

    return {
      data: products.map(mapProductSummary),

      meta: {
        page,
        limit,
        total,
        totalPages,

        hasNextPage: page < totalPages,

        hasPreviousPage: page > 1 && totalPages > 0,
      },
    };
  }

  async findBySlug(slug: string): Promise<CatalogueProductDetail> {
    const product = await this.prisma.product.findFirst({
      where: {
        ...publicProductWhere(),
        slug,
      },

      select: productDetailSelect,
    });

    if (!product) {
      throw new NotFoundException(`Product "${slug}" was not found.`);
    }

    return mapProductDetail(product);
  }

  async findVariants(slug: string): Promise<CatalogueVariant[]> {
    const product = await this.findBySlug(slug);

    return product.variants;
  }

  async findSpecifications(slug: string): Promise<CatalogueSpecification[]> {
    const product = await this.findBySlug(slug);

    return product.specifications;
  }

  async findMedia(slug: string): Promise<CatalogueMedia[]> {
    const product = await this.findBySlug(slug);

    return product.media;
  }
}
