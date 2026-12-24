import type {
  CatalogueAvailability,
  CatalogueFinish,
  CatalogueProductSummary,
  CatalogueVariant,
} from '@aether/shared';

import type { ProductSummaryRecord } from '../queries/product.select';

import { mapCategorySummary } from './category.mapper';
import { mapMedia } from './media.mapper';
import { mapVariant } from './variant.mapper';

export function getProductAvailability(
  variants: CatalogueVariant[],
): CatalogueAvailability {
  const priority: CatalogueAvailability[] = [
    'AVAILABLE',
    'IN_STOCK',
    'LOW_STOCK',
    'BACKORDER',
    'OUT_OF_STOCK',
  ];

  return (
    priority.find((availability) =>
      variants.some((variant) => variant.availability === availability),
    ) ?? 'OUT_OF_STOCK'
  );
}

export function getProductFinishes(
  variants: CatalogueVariant[],
): CatalogueFinish[] {
  const finishes = new Map<string, CatalogueFinish>();

  for (const variant of variants) {
    finishes.set(variant.finish.id, variant.finish);
  }

  return Array.from(finishes.values()).sort(
    (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
  );
}

export function mapProductSummary(
  product: ProductSummaryRecord,
): CatalogueProductSummary {
  const variants = product.variants.map((variant) =>
    mapVariant(variant, product.currency),
  );

  const prices = variants.map((variant) => variant.price);

  const minPrice = prices.length > 0 ? Math.min(...prices) : product.basePrice;

  const maxPrice = prices.length > 0 ? Math.max(...prices) : product.basePrice;

  const defaultVariant =
    variants.find((variant) => variant.isDefault) ?? variants[0] ?? null;

  const defaultVariantPrice = defaultVariant?.price ?? product.basePrice;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,

    tagline: product.tagline,
    shortDescription: product.shortDescription,

    category: mapCategorySummary(product.category),

    basePrice: minPrice,
    defaultVariantPrice,
    currency: product.currency,

    priceRange: {
      min: minPrice,
      max: maxPrice,
      currency: product.currency,
    },

    isFeatured: product.isFeatured,
    isConfigurable: product.isConfigurable,

    primaryImage: product.media[0] ? mapMedia(product.media[0]) : null,

    finishes: getProductFinishes(variants),

    availability: getProductAvailability(variants),

    isPurchasable: variants.some((variant) => variant.isPurchasable),
  };
}
