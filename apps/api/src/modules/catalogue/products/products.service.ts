import { Injectable } from '@nestjs/common';

import type {
  CatalogueProductSummary,
  PaginatedResponse,
} from '@aether/shared';

import { PrismaService } from '../../database/prisma.service';

import type { ProductQueryDto } from '../dto/product-query.dto';

import { productSummarySelect } from '../queries/product.select';

import {
  buildProductWhere,
  buildProductOrderBy,
} from '../queries/product-query.builder';

import { mapProductSummary } from '../mappers/product.mapper';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    query: ProductQueryDto,
  ): Promise<PaginatedResponse<CatalogueProductSummary>> {
    const { page, limit } = query;

    const where = buildProductWhere(query, this.prisma);

    const orderBy = buildProductOrderBy(query.sort);

    const skip = (page - 1) * limit;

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
}
