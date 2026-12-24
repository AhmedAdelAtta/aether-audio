import { ApiProperty } from '@nestjs/swagger';

import { IsString, Matches, MaxLength } from 'class-validator';

import {
  CATALOGUE_SLUG_PATTERN,
  MAX_CATALOGUE_SLUG_LENGTH,
} from '@aether/shared';

export class SlugParamDto {
  @ApiProperty({
    example: 'aether-one',
  })
  @IsString()
  @MaxLength(MAX_CATALOGUE_SLUG_LENGTH)
  @Matches(CATALOGUE_SLUG_PATTERN)
  slug!: string;
}
