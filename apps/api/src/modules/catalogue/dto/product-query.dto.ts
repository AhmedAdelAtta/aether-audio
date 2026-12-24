import { ApiPropertyOptional } from '@nestjs/swagger';

import { Transform, Type } from 'class-transformer';

import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  CATALOGUE_PRODUCT_SORTS,
  CATALOGUE_SLUG_PATTERN,
  DEFAULT_CATALOGUE_SORT,
  DEFAULT_PAGE,
  DEFAULT_PAGE_LIMIT,
  MAX_PAGE_LIMIT,
  MAX_CATALOGUE_PRICE,
  MAX_CATALOGUE_SEARCH_LENGTH,
  MAX_CATALOGUE_SLUG_LENGTH,
} from '@aether/shared';

import type {
  CatalogueProductQuery,
  CatalogueProductSort,
} from '@aether/shared';

function parseBoolean(value: unknown): unknown {
  if (value === 'true' || value === true) {
    return true;
  }

  if (value === 'false' || value === false) {
    return false;
  }

  return value;
}

function parseInteger(value: unknown): unknown {
  if (typeof value === 'string' && /^\d+$/.test(value)) {
    return Number(value);
  }

  return value;
}

export class ProductQueryDto implements CatalogueProductQuery {
  @ApiPropertyOptional({
    default: DEFAULT_PAGE,
    minimum: 1,
    maximum: 10000,
  })
  @Transform(({ value }) => parseInteger(value))
  @IsInt()
  @Min(1)
  @Max(10000)
  page: number = DEFAULT_PAGE;

  @ApiPropertyOptional({
    default: DEFAULT_PAGE_LIMIT,
    minimum: 1,
    maximum: MAX_PAGE_LIMIT,
  })
  @Transform(({ value }) => parseInteger(value))
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE_LIMIT)
  limit: number = DEFAULT_PAGE_LIMIT;

  @ApiPropertyOptional({
    example: 'headphones',
    maxLength: MAX_CATALOGUE_SEARCH_LENGTH,
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(MAX_CATALOGUE_SEARCH_LENGTH)
  search?: string;

  @ApiPropertyOptional({
    example: 'wireless',
  })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_CATALOGUE_SLUG_LENGTH)
  @Matches(CATALOGUE_SLUG_PATTERN)
  category?: string;

  @ApiPropertyOptional({
    example: 'obsidian',
  })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_CATALOGUE_SLUG_LENGTH)
  @Matches(CATALOGUE_SLUG_PATTERN)
  finish?: string;

  @ApiPropertyOptional({
    example: 'aluminium',
  })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_CATALOGUE_SLUG_LENGTH)
  @Matches(CATALOGUE_SLUG_PATTERN)
  material?: string;

  @ApiPropertyOptional({
    description: 'Minimum price in minor units',
    example: 20000,
  })
  @IsOptional()
  @Transform(({ value }) => parseInteger(value))
  @IsInt()
  @Min(0)
  @Max(MAX_CATALOGUE_PRICE)
  minPrice?: number;

  @ApiPropertyOptional({
    description: 'Maximum price in minor units',
    example: 40000,
  })
  @IsOptional()
  @Transform(({ value }) => parseInteger(value))
  @IsInt()
  @Min(0)
  @Max(MAX_CATALOGUE_PRICE)
  maxPrice?: number;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => parseBoolean(value))
  @IsBoolean()
  featured?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => parseBoolean(value))
  @IsBoolean()
  configurable?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => parseBoolean(value))
  @IsBoolean()
  inStock?: boolean;

  @ApiPropertyOptional({
    enum: [...CATALOGUE_PRODUCT_SORTS],
    default: DEFAULT_CATALOGUE_SORT,
  })
  @IsIn(CATALOGUE_PRODUCT_SORTS)
  sort: CatalogueProductSort = DEFAULT_CATALOGUE_SORT;
}
