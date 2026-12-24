import { Injectable, NotFoundException } from '@nestjs/common';

import type {
  CatalogueCategory,
  CatalogueCategoryDetail,
} from '@aether/shared';

import { PrismaService } from '../../database/prisma.service';

import { categorySelect } from '../queries/catalogue.select';

import { publicProductWhere } from '../queries/catalogue.where';

import { mapCategory, mapCategoryDetail } from '../mappers/category.mapper';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<CatalogueCategory[]> {
    const categories = await this.prisma.category.findMany({
      where: {
        isActive: true,
      },

      select: categorySelect,

      orderBy: [
        {
          sortOrder: 'asc',
        },
        {
          name: 'asc',
        },
        {
          id: 'asc',
        },
      ],
    });

    return categories.map(mapCategory);
  }

  async findBySlug(slug: string): Promise<CatalogueCategoryDetail> {
    const category = await this.prisma.category.findFirst({
      where: {
        slug,
        isActive: true,
      },

      select: {
        ...categorySelect,

        _count: {
          select: {
            products: {
              where: publicProductWhere(),
            },
          },
        },
      },
    });

    if (!category) {
      throw new NotFoundException(`Category "${slug}" was not found.`);
    }

    return mapCategoryDetail(category, category._count.products);
  }
}
