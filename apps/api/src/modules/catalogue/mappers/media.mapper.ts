import type { CatalogueMedia } from '@aether/shared';

import type { MediaRecord } from '../queries/product.select';

export function mapMedia(media: MediaRecord): CatalogueMedia {
  return {
    id: media.id,
    type: media.type,

    purpose: media.storageKey?.startsWith('studio/') ? 'STUDIO' : 'PRODUCT',

    url: media.url,
    thumbnailUrl: media.thumbnailUrl,

    altText: media.altText,
    caption: media.caption,

    width: media.width,
    height: media.height,

    finishSlug: media.finish?.slug ?? null,

    isPrimary: media.isPrimary,
    sortOrder: media.sortOrder,
  };
}
