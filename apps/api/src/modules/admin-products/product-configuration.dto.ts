import {
  IsString,
  IsUUID,
  IsInt,
  IsBoolean,
  IsOptional,
  IsNumber,
  IsIn,
  Matches,
  MinLength,
  MaxLength,
  Min,
  Max,
} from 'class-validator';

export class VariantDto {
  @IsUUID()
  finishId!: string;

  @IsUUID()
  materialId!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  @Matches(/^[A-Za-z0-9_-]+$/)
  sku!: string;

  @IsInt()
  @Min(0)
  @Max(2147483647)
  price!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(2147483647)
  compareAtPrice!: number | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1000000)
  weightGrams!: number | null;

  @IsBoolean()
  isActive!: boolean;

  @IsBoolean()
  isDefault!: boolean;

  @IsInt()
  @Min(0)
  @Max(100000)
  sortOrder!: number;

  @IsInt()
  @Min(0)
  @Max(1000000)
  quantity!: number;

  @IsInt()
  @Min(0)
  @Max(1000000)
  lowStockThreshold!: number;

  @IsBoolean()
  trackInventory!: boolean;

  @IsBoolean()
  allowBackorder!: boolean;
}

export class SpecificationDto {
  @IsString()
  @MaxLength(100)
  @Matches(/^[A-Za-z][A-Za-z0-9_-]*$/)
  key!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(120)
  label!: string;

  @IsString()
  @MaxLength(100)
  group!: string;

  @IsIn(['TEXT', 'NUMBER', 'BOOLEAN'])
  valueType!: 'TEXT' | 'NUMBER' | 'BOOLEAN';

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  textValue!: string | null;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 4 })
  @Min(-99999999.9999)
  @Max(99999999.9999)
  numberValue!: number | null;

  @IsOptional()
  @IsBoolean()
  booleanValue!: boolean | null;

  @IsString()
  @MaxLength(30)
  unit!: string;

  @IsBoolean()
  isComparable!: boolean;

  @IsInt()
  @Min(0)
  @Max(100000)
  sortOrder!: number;
}
