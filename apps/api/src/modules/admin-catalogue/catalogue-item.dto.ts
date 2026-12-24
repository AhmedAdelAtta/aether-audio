import {
  IsString,
  IsBoolean,
  IsInt,
  IsOptional,
  Matches,
  MinLength,
  MaxLength,
  Min,
  Max,
} from 'class-validator';

export class CatalogueItemDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @IsString()
  @MaxLength(120)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug!: string;

  @IsString()
  @MaxLength(5000)
  description!: string;

  @IsBoolean()
  isActive!: boolean;

  @IsInt()
  @Min(0)
  @Max(100000)
  sortOrder!: number;

  @IsOptional()
  @IsString()
  @Matches(/^#[0-9a-fA-F]{6}$/)
  hexColor?: string;
}
