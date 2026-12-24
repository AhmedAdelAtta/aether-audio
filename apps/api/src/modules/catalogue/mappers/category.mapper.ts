import type {
  CatalogueCategory,
  CatalogueCategorySummary,
  CatalogueCategoryDetail,
} from '@aether/shared';

import type {
  CategoryRecord,
  CategorySummaryRecord,
} from '../queries/catalogue.select';

export function mapCategory(category: CategoryRecord): CatalogueCategory {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    imageUrl: category.imageUrl,
    sortOrder: category.sortOrder,
  };
}

export function mapCategorySummary(
  category: CategorySummaryRecord,
): CatalogueCategorySummary {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
  };
}

export function mapCategoryDetail(
  category: CategoryRecord,
  productCount: number,
): CatalogueCategoryDetail {
  return {
    ...mapCategory(category),
    productCount,
  };
}
