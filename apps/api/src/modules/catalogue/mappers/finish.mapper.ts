import type { CatalogueFinish } from '@aether/shared';

import type { FinishRecord } from '../queries/catalogue.select';

export function mapFinish(finish: FinishRecord): CatalogueFinish {
  return {
    id: finish.id,
    name: finish.name,
    slug: finish.slug,
    hexColor: finish.hexColor,
    description: finish.description,
    sortOrder: finish.sortOrder,
  };
}
