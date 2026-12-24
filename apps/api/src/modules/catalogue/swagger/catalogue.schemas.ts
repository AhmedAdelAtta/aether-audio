import type { ApiOkResponse } from '@nestjs/swagger';

type SchemaObject = Extract<
  NonNullable<Parameters<typeof ApiOkResponse>[0]>,
  { schema: unknown }
>['schema'];

function object(properties: Record<string, SchemaObject>): SchemaObject {
  return {
    type: 'object',
    properties,
    required: Object.keys(properties),
  };
}

function array(items: SchemaObject): SchemaObject {
  return {
    type: 'array',
    items,
  };
}

function nullable(schema: SchemaObject): SchemaObject {
  return {
    ...schema,
    nullable: true,
  };
}

function enumeration(values: string[]): SchemaObject {
  return {
    type: 'string',
    enum: values,
  };
}

const string: SchemaObject = { type: 'string' };

const uuid: SchemaObject = {
  type: 'string',
  format: 'uuid',
};

const integer: SchemaObject = {
  type: 'integer',
};

const boolean: SchemaObject = {
  type: 'boolean',
};

const price: SchemaObject = {
  type: 'integer',
  minimum: 0,
  description: 'Price in integer minor currency units.',
  example: 34900,
};

const currency: SchemaObject = {
  type: 'string',
  minLength: 3,
  maxLength: 3,
  example: 'USD',
};

const availability = enumeration([
  'IN_STOCK',
  'LOW_STOCK',
  'OUT_OF_STOCK',
  'BACKORDER',
  'AVAILABLE',
]);

const categorySummaryProperties = {
  id: uuid,
  name: string,
  slug: string,
};

const categoryProperties = {
  ...categorySummaryProperties,
  description: nullable(string),
  imageUrl: nullable(string),
  sortOrder: integer,
};

export const categorySchema = object(categoryProperties);

export const categoryDetailSchema = object({
  ...categoryProperties,
  productCount: integer,
});

export const categoriesSchema = array(categorySchema);

export const finishSchema = object({
  id: uuid,
  name: string,
  slug: string,
  hexColor: {
    type: 'string',
    example: '#202124',
    pattern: '^#[0-9a-fA-F]{6}$',
  },
  description: nullable(string),
  sortOrder: integer,
});

export const finishesSchema = array(finishSchema);

export const materialSchema = object({
  id: uuid,
  name: string,
  slug: string,
  description: nullable(string),
  sortOrder: integer,
});

export const materialsSchema = array(materialSchema);

export const mediaSchema = object({
  id: uuid,
  type: enumeration(['IMAGE', 'VIDEO']),
  purpose: enumeration(['PRODUCT', 'STUDIO']),
  url: string,
  thumbnailUrl: nullable(string),
  altText: nullable(string),
  caption: nullable(string),
  width: nullable(integer),
  height: nullable(integer),
  finishSlug: nullable(string),
  isPrimary: boolean,
  sortOrder: integer,
});

export const mediaListSchema = array(mediaSchema);

export const modelAssetSchema = object({
  id: uuid,
  name: string,
  version: integer,
  url: string,
  thumbnailUrl: nullable(string),
  mimeType: string,
  fileSize: nullable(integer),
  checksum: nullable(string),
  configuration: nullable({
    type: 'object',
    additionalProperties: true,
  }),
});

export const variantSchema = object({
  id: uuid,
  sku: string,
  finish: finishSchema,
  material: materialSchema,
  price,
  compareAtPrice: nullable(price),
  currency,
  weightGrams: nullable(integer),
  isDefault: boolean,
  sortOrder: integer,
  availability,
  isPurchasable: boolean,
});

export const variantsSchema = array(variantSchema);

const specificationProperties = {
  id: uuid,
  key: string,
  label: string,
  group: nullable(string),
  unit: nullable(string),
  isComparable: boolean,
  sortOrder: integer,
};

export const specificationSchema: SchemaObject = {
  oneOf: [
    object({
      ...specificationProperties,
      valueType: enumeration(['TEXT']),
      value: string,
    }),
    object({
      ...specificationProperties,
      valueType: enumeration(['NUMBER']),
      value: { type: 'number' },
    }),
    object({
      ...specificationProperties,
      valueType: enumeration(['BOOLEAN']),
      value: boolean,
    }),
  ],
};

export const specificationsSchema = array(specificationSchema);

export const priceRangeSchema = object({
  min: price,
  max: price,
  currency,
});

const productSummaryProperties = {
  id: uuid,
  name: string,
  slug: string,
  tagline: nullable(string),
  shortDescription: nullable(string),
  category: object(categorySummaryProperties),
  basePrice: price,
  defaultVariantPrice: price,
  currency,
  priceRange: priceRangeSchema,
  isFeatured: boolean,
  isConfigurable: boolean,
  primaryImage: nullable(mediaSchema),
  finishes: finishesSchema,
  availability,
  isPurchasable: boolean,
};

export const productSummarySchema = object(productSummaryProperties);

export const productDetailSchema = object({
  ...productSummaryProperties,
  description: nullable(string),
  materials: materialsSchema,
  variants: variantsSchema,
  defaultVariant: nullable(variantSchema),
  specifications: specificationsSchema,
  media: mediaListSchema,
  modelAsset: nullable(modelAssetSchema),
  seoTitle: nullable(string),
  seoDescription: nullable(string),
});

export const paginationMetaSchema = object({
  page: integer,
  limit: integer,
  total: integer,
  totalPages: integer,
  hasNextPage: boolean,
  hasPreviousPage: boolean,
});

export const paginatedProductsSchema = object({
  data: array(productSummarySchema),
  meta: paginationMetaSchema,
});

export const comparisonProductSchema = object({
  id: uuid,
  name: string,
  slug: string,
  tagline: nullable(string),
  basePrice: price,
  currency,
  primaryImage: nullable(mediaSchema),
  specifications: specificationsSchema,
  isPurchasable: boolean,
});

export const comparisonSchema = object({
  products: array(comparisonProductSchema),
});

export const configurationSchema = object({
  productId: uuid,
  productSlug: string,
  productName: string,
  variant: variantSchema,
  quantity: {
    type: 'integer',
    minimum: 1,
    maximum: 99,
  },
  unitPrice: price,
  subtotal: price,
  currency,
  canPurchase: boolean,
});

export const catalogueErrorSchema: SchemaObject = {
  type: 'object',
  required: ['statusCode', 'message'],
  properties: {
    statusCode: integer,
    message: {
      oneOf: [string, array(string)],
    },
    error: string,
  },
};
