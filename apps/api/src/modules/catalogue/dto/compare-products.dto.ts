import { ApiProperty } from '@nestjs/swagger';

import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

import {
  CATALOGUE_SLUG_PATTERN,
  MAX_CATALOGUE_SLUG_LENGTH,
  MIN_COMPARE_PRODUCTS,
  MAX_COMPARE_PRODUCTS,
} from '@aether/shared';

import type { CatalogueCompareRequest } from '@aether/shared';

export class CompareProductsDto implements CatalogueCompareRequest {
  @ApiProperty({
    type: [String],
    example: ['aether-one', 'aether-pro', 'aether-air'],
    minItems: MIN_COMPARE_PRODUCTS,
    maxItems: MAX_COMPARE_PRODUCTS,
    uniqueItems: true,
  })
  @IsArray()
  @ArrayMinSize(MIN_COMPARE_PRODUCTS)
  @ArrayMaxSize(MAX_COMPARE_PRODUCTS)
  @ArrayUnique()
  @IsString({ each: true })
  @MaxLength(MAX_CATALOGUE_SLUG_LENGTH, {
    each: true,
  })
  @Matches(CATALOGUE_SLUG_PATTERN, {
    each: true,
  })
  productSlugs!: string[];
}
