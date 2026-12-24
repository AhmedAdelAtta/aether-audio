import type { CatalogueModelAsset } from '@aether/shared';

import type { ModelAssetRecord } from '../queries/product-detail.select';

export function mapModelAsset(asset: ModelAssetRecord): CatalogueModelAsset {
  const configuration =
    asset.configuration !== null &&
    typeof asset.configuration === 'object' &&
    !Array.isArray(asset.configuration)
      ? asset.configuration
      : null;

  return {
    id: asset.id,
    name: asset.name,
    version: asset.version,

    url: asset.url,
    thumbnailUrl: asset.thumbnailUrl,

    mimeType: asset.mimeType,
    fileSize: asset.fileSize,
    checksum: asset.checksum,

    configuration,
  };
}
