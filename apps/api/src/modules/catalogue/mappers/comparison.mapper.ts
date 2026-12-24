import type { CatalogueComparisonProduct } from '@aether/shared';

import type { ComparisonRecord } from '../queries/comparison.select';

import { mapProductSummary } from './product.mapper';

import { mapSpecification } from './specification.mapper';

export function mapComparisonProduct(
  product: ComparisonRecord,
): CatalogueComparisonProduct {
  const summary = mapProductSummary(product);

  return {
    id: summary.id,
    name: summary.name,
    slug: summary.slug,
    tagline: summary.tagline,

    basePrice: summary.basePrice,
    currency: summary.currency,

    primaryImage: summary.primaryImage,

    specifications: product.specifications.map(mapSpecification),

    isPurchasable: summary.isPurchasable,
  };
}
