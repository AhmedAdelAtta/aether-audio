import type { CatalogueMaterial } from '@aether/shared';

import type { MaterialRecord } from '../queries/catalogue.select';

export function mapMaterial(material: MaterialRecord): CatalogueMaterial {
  return {
    id: material.id,
    name: material.name,
    slug: material.slug,
    description: material.description,
    sortOrder: material.sortOrder,
  };
}
