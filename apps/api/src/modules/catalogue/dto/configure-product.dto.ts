import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import {
  IsInt,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

import {
  CATALOGUE_SLUG_PATTERN,
  MAX_CATALOGUE_SLUG_LENGTH,
  MIN_PURCHASE_QUANTITY,
  MAX_PURCHASE_QUANTITY,
} from '@aether/shared';

import type { CatalogueConfigurationRequest } from '@aether/shared';

export class ConfigureProductDto implements CatalogueConfigurationRequest {
  @ApiProperty({
    example: 'obsidian',
  })
  @IsString()
  @MaxLength(MAX_CATALOGUE_SLUG_LENGTH)
  @Matches(CATALOGUE_SLUG_PATTERN)
  finishSlug!: string;

  @ApiProperty({
    example: 'carbon-fibre',
  })
  @IsString()
  @MaxLength(MAX_CATALOGUE_SLUG_LENGTH)
  @Matches(CATALOGUE_SLUG_PATTERN)
  materialSlug!: string;

  @ApiPropertyOptional({
    default: MIN_PURCHASE_QUANTITY,
    minimum: MIN_PURCHASE_QUANTITY,
    maximum: MAX_PURCHASE_QUANTITY,
  })
  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsInt()
  @Min(MIN_PURCHASE_QUANTITY)
  @Max(MAX_PURCHASE_QUANTITY)
  quantity: number = MIN_PURCHASE_QUANTITY;
}
