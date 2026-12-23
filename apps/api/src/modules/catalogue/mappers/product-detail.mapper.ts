import type {
  CatalogueMaterial,
  CatalogueProductDetail,
  CatalogueVariant,
} from '@aether/shared';

import type { ProductDetailRecord } from '../queries/product-detail.select';

import { mapProductSummary } from './product.mapper';
import { mapVariant } from './variant.mapper';
import { mapMedia } from './media.mapper';
import { mapSpecification } from './specification.mapper';
import { mapModelAsset } from './model-asset.mapper';

export function getProductMaterials(
  variants: CatalogueVariant[],
): CatalogueMaterial[] {
  const materials = new Map<string, CatalogueMaterial>();

  for (const variant of variants) {
    materials.set(variant.material.id, variant.material);
  }

  return Array.from(materials.values()).sort(
    (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
  );
}

export function mapProductDetail(
  product: ProductDetailRecord,
): CatalogueProductDetail {
  const primaryMedia = product.media.filter(
    (media) => media.isPrimary && media.type === 'IMAGE',
  );

  const summary = mapProductSummary({
    ...product,
    media: primaryMedia,
  });

  const variants = product.variants.map((variant) =>
    mapVariant(variant, product.currency),
  );

  const defaultVariant = variants.find((variant) => variant.isDefault) ?? null;

  const modelAsset =
    product.isConfigurable && product.modelAssets[0]
      ? mapModelAsset(product.modelAssets[0])
      : null;

  return {
    ...summary,

    description: product.description,

    materials: getProductMaterials(variants),

    variants,
    defaultVariant,

    specifications: product.specifications.map(mapSpecification),

    media: product.media.map(mapMedia),

    modelAsset,

    seoTitle: product.seoTitle,
    seoDescription: product.seoDescription,
  };
}
