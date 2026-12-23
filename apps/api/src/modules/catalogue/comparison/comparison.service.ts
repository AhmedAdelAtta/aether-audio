import { Injectable, NotFoundException } from '@nestjs/common';

import type { CatalogueComparison } from '@aether/shared';

import { PrismaService } from '../../database/prisma.service';

import type { CompareProductsDto } from '../dto/compare-products.dto';

import { comparisonSelect } from '../queries/comparison.select';

import { publicProductWhere } from '../queries/catalogue.where';

import { mapComparisonProduct } from '../mappers/comparison.mapper';

@Injectable()
export class ComparisonService {
  constructor(private readonly prisma: PrismaService) {}

  async compare(request: CompareProductsDto): Promise<CatalogueComparison> {
    const { productSlugs } = request;

    const products = await this.prisma.product.findMany({
      where: {
        ...publicProductWhere(),

        slug: {
          in: productSlugs,
        },
      },

      select: comparisonSelect,
    });

    const productsBySlug = new Map(
      products.map((product) => [product.slug, product]),
    );

    const missingSlugs = productSlugs.filter(
      (slug) => !productsBySlug.has(slug),
    );

    if (missingSlugs.length > 0) {
      throw new NotFoundException(
        `Products not found: ${missingSlugs.join(', ')}.`,
      );
    }

    return {
      products: productSlugs.map((slug) => {
        const product = productsBySlug.get(slug);

        if (!product) {
          throw new NotFoundException(`Product "${slug}" was not found.`);
        }

        return mapComparisonProduct(product);
      }),
    };
  }
}
