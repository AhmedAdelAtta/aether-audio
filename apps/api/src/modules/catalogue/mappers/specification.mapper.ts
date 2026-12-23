import { InternalServerErrorException } from '@nestjs/common';

import type { CatalogueSpecification } from '@aether/shared';

import type { SpecificationRecord } from '../queries/product-detail.select';

export function mapSpecification(
  specification: SpecificationRecord,
): CatalogueSpecification {
  const base = {
    id: specification.id,
    key: specification.key,
    label: specification.label,
    group: specification.group,
    unit: specification.unit,
    isComparable: specification.isComparable,
    sortOrder: specification.sortOrder,
  };

  switch (specification.valueType) {
    case 'TEXT': {
      if (specification.textValue === null) {
        break;
      }

      return {
        ...base,
        valueType: 'TEXT',
        value: specification.textValue,
      };
    }

    case 'NUMBER': {
      if (specification.numberValue === null) {
        break;
      }

      return {
        ...base,
        valueType: 'NUMBER',
        value: specification.numberValue.toNumber(),
      };
    }

    case 'BOOLEAN': {
      if (specification.booleanValue === null) {
        break;
      }

      return {
        ...base,
        valueType: 'BOOLEAN',
        value: specification.booleanValue,
      };
    }
  }

  throw new InternalServerErrorException('Invalid product specification data.');
}
