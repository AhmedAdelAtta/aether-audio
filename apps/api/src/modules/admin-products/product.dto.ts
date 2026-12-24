import {
  IsString,
  IsBoolean,
  IsUUID,
  IsInt,
  IsIn,
  Matches,
  MaxLength,
  MinLength,
  Min,
  Max,
} from 'class-validator';

export class ProductDto {
  @IsString()
  @MinLength(1)
  @MaxLength(160)
  name!: string;

  @IsString()
  @MaxLength(160)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug!: string;

  @IsUUID()
  categoryId!: string;

  @IsString()
  @MaxLength(255)
  tagline!: string;

  @IsString()
  @MaxLength(2000)
  shortDescription!: string;

  @IsString()
  @MaxLength(20000)
  description!: string;

  @IsIn(['DRAFT', 'ACTIVE', 'ARCHIVED'])
  status!: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';

  @IsBoolean()
  isFeatured!: boolean;

  @IsBoolean()
  isConfigurable!: boolean;

  @IsInt()
  @Min(0)
  @Max(100000)
  sortOrder!: number;
}
