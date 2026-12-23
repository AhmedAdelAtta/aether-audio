-- CreateEnum
CREATE TYPE "ProductStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('IMAGE', 'VIDEO');

-- CreateEnum
CREATE TYPE "SpecificationType" AS ENUM ('TEXT', 'NUMBER', 'BOOLEAN');

-- CreateEnum
CREATE TYPE "StockMovementType" AS ENUM ('INITIAL', 'RESTOCK', 'SALE', 'RETURN', 'ADJUSTMENT', 'DAMAGE', 'RESERVATION', 'RELEASE');

-- CreateTable
CREATE TABLE "categories" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" UUID NOT NULL,
    "categoryId" UUID NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "slug" VARCHAR(160) NOT NULL,
    "tagline" VARCHAR(255),
    "shortDescription" TEXT,
    "description" TEXT,
    "basePrice" INTEGER NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'USD',
    "status" "ProductStatus" NOT NULL DEFAULT 'DRAFT',
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "isConfigurable" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "seoTitle" VARCHAR(160),
    "seoDescription" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "finishes" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "hexColor" VARCHAR(7) NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "finishes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materials" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "materials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_variants" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "finishId" UUID NOT NULL,
    "materialId" UUID NOT NULL,
    "sku" VARCHAR(80) NOT NULL,
    "price" INTEGER NOT NULL,
    "compareAtPrice" INTEGER,
    "weightGrams" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_variants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_specifications" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "key" VARCHAR(100) NOT NULL,
    "label" VARCHAR(120) NOT NULL,
    "group" VARCHAR(100),
    "valueType" "SpecificationType" NOT NULL DEFAULT 'TEXT',
    "textValue" TEXT,
    "numberValue" DECIMAL(12,4),
    "booleanValue" BOOLEAN,
    "unit" VARCHAR(30),
    "isComparable" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_specifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_media" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "finishId" UUID,
    "type" "MediaType" NOT NULL DEFAULT 'IMAGE',
    "url" TEXT NOT NULL,
    "thumbnailUrl" TEXT,
    "storageKey" TEXT,
    "mimeType" VARCHAR(100),
    "fileSize" INTEGER,
    "width" INTEGER,
    "height" INTEGER,
    "altText" TEXT,
    "caption" TEXT,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "model_assets" (
    "id" UUID NOT NULL,
    "productId" UUID NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "url" TEXT NOT NULL,
    "storageKey" TEXT,
    "thumbnailUrl" TEXT,
    "mimeType" VARCHAR(100) NOT NULL DEFAULT 'model/gltf-binary',
    "fileSize" INTEGER,
    "checksum" VARCHAR(128),
    "configuration" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "isConfiguratorReady" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "model_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory" (
    "id" UUID NOT NULL,
    "variantId" UUID NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "reservedQuantity" INTEGER NOT NULL DEFAULT 0,
    "lowStockThreshold" INTEGER NOT NULL DEFAULT 5,
    "trackInventory" BOOLEAN NOT NULL DEFAULT true,
    "allowBackorder" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock_movements" (
    "id" UUID NOT NULL,
    "inventoryId" UUID NOT NULL,
    "type" "StockMovementType" NOT NULL,
    "quantityChange" INTEGER NOT NULL DEFAULT 0,
    "reservedQuantityChange" INTEGER NOT NULL DEFAULT 0,
    "previousQuantity" INTEGER NOT NULL,
    "resultingQuantity" INTEGER NOT NULL,
    "previousReservedQuantity" INTEGER NOT NULL,
    "resultingReservedQuantity" INTEGER NOT NULL,
    "reference" VARCHAR(160),
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_movements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");

-- CreateIndex
CREATE INDEX "categories_isActive_sortOrder_idx" ON "categories"("isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "products_slug_key" ON "products"("slug");

-- CreateIndex
CREATE INDEX "products_categoryId_status_idx" ON "products"("categoryId", "status");

-- CreateIndex
CREATE INDEX "products_status_sortOrder_idx" ON "products"("status", "sortOrder");

-- CreateIndex
CREATE INDEX "products_isFeatured_status_idx" ON "products"("isFeatured", "status");

-- CreateIndex
CREATE UNIQUE INDEX "finishes_slug_key" ON "finishes"("slug");

-- CreateIndex
CREATE INDEX "finishes_isActive_sortOrder_idx" ON "finishes"("isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "materials_slug_key" ON "materials"("slug");

-- CreateIndex
CREATE INDEX "materials_isActive_sortOrder_idx" ON "materials"("isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "product_variants_sku_key" ON "product_variants"("sku");

-- CreateIndex
CREATE INDEX "product_variants_productId_isActive_sortOrder_idx" ON "product_variants"("productId", "isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "product_variants_finishId_idx" ON "product_variants"("finishId");

-- CreateIndex
CREATE INDEX "product_variants_materialId_idx" ON "product_variants"("materialId");

-- CreateIndex
CREATE UNIQUE INDEX "product_variants_productId_finishId_materialId_key" ON "product_variants"("productId", "finishId", "materialId");

-- CreateIndex
CREATE INDEX "product_specifications_productId_sortOrder_idx" ON "product_specifications"("productId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "product_specifications_productId_key_key" ON "product_specifications"("productId", "key");

-- CreateIndex
CREATE INDEX "product_media_productId_sortOrder_idx" ON "product_media"("productId", "sortOrder");

-- CreateIndex
CREATE INDEX "product_media_productId_finishId_idx" ON "product_media"("productId", "finishId");

-- CreateIndex
CREATE INDEX "model_assets_productId_isActive_idx" ON "model_assets"("productId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "model_assets_productId_version_key" ON "model_assets"("productId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "inventory_variantId_key" ON "inventory"("variantId");

-- CreateIndex
CREATE INDEX "stock_movements_inventoryId_createdAt_idx" ON "stock_movements"("inventoryId", "createdAt");

-- CreateIndex
CREATE INDEX "stock_movements_type_createdAt_idx" ON "stock_movements"("type", "createdAt");

-- CreateIndex
CREATE INDEX "stock_movements_reference_idx" ON "stock_movements"("reference");

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_finishId_fkey" FOREIGN KEY ("finishId") REFERENCES "finishes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_materialId_fkey" FOREIGN KEY ("materialId") REFERENCES "materials"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_specifications" ADD CONSTRAINT "product_specifications_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_media" ADD CONSTRAINT "product_media_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_media" ADD CONSTRAINT "product_media_finishId_fkey" FOREIGN KEY ("finishId") REFERENCES "finishes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "model_assets" ADD CONSTRAINT "model_assets_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_inventoryId_fkey" FOREIGN KEY ("inventoryId") REFERENCES "inventory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- ======================================================
-- AETHER DATABASE INTEGRITY CONSTRAINTS
-- ======================================================

-- PRODUCT PRICING

ALTER TABLE "products"
ADD CONSTRAINT "products_base_price_non_negative"
CHECK ("basePrice" >= 0);

ALTER TABLE "products"
ADD CONSTRAINT "products_currency_format"
CHECK ("currency" ~ '^[A-Z]{3}$');

-- PRODUCT VARIANTS

ALTER TABLE "product_variants"
ADD CONSTRAINT "variants_price_non_negative"
CHECK ("price" >= 0);

ALTER TABLE "product_variants"
ADD CONSTRAINT "variants_compare_at_price_valid"
CHECK (
    "compareAtPrice" IS NULL
    OR "compareAtPrice" >= "price"
);

ALTER TABLE "product_variants"
ADD CONSTRAINT "variants_weight_positive"
CHECK (
    "weightGrams" IS NULL
    OR "weightGrams" > 0
);

ALTER TABLE "product_variants"
ADD CONSTRAINT "variants_default_must_be_active"
CHECK (
    NOT "isDefault"
    OR "isActive"
);

-- FINISH COLOURS

ALTER TABLE "finishes"
ADD CONSTRAINT "finishes_hex_color_valid"
CHECK (
    "hexColor" ~ '^#[0-9A-Fa-f]{6}$'
);

-- PRODUCT SPECIFICATIONS

ALTER TABLE "product_specifications"
ADD CONSTRAINT "specifications_value_type_valid"
CHECK (
    (
        "valueType" = 'TEXT'
        AND "textValue" IS NOT NULL
        AND "numberValue" IS NULL
        AND "booleanValue" IS NULL
    )
    OR
    (
        "valueType" = 'NUMBER'
        AND "textValue" IS NULL
        AND "numberValue" IS NOT NULL
        AND "booleanValue" IS NULL
    )
    OR
    (
        "valueType" = 'BOOLEAN'
        AND "textValue" IS NULL
        AND "numberValue" IS NULL
        AND "booleanValue" IS NOT NULL
    )
);

-- PRODUCT MEDIA

ALTER TABLE "product_media"
ADD CONSTRAINT "media_file_size_positive"
CHECK (
    "fileSize" IS NULL
    OR "fileSize" > 0
);

ALTER TABLE "product_media"
ADD CONSTRAINT "media_width_positive"
CHECK (
    "width" IS NULL
    OR "width" > 0
);

ALTER TABLE "product_media"
ADD CONSTRAINT "media_height_positive"
CHECK (
    "height" IS NULL
    OR "height" > 0
);

ALTER TABLE "product_media"
ADD CONSTRAINT "media_primary_must_be_image"
CHECK (
    NOT "isPrimary"
    OR "type" = 'IMAGE'
);

-- 3D MODEL ASSETS

ALTER TABLE "model_assets"
ADD CONSTRAINT "model_assets_version_positive"
CHECK ("version" > 0);

ALTER TABLE "model_assets"
ADD CONSTRAINT "model_assets_file_size_positive"
CHECK (
    "fileSize" IS NULL
    OR "fileSize" > 0
);

ALTER TABLE "model_assets"
ADD CONSTRAINT "model_assets_active_must_be_ready"
CHECK (
    NOT "isActive"
    OR "isConfiguratorReady"
);

-- INVENTORY

ALTER TABLE "inventory"
ADD CONSTRAINT "inventory_quantity_non_negative"
CHECK ("quantity" >= 0);

ALTER TABLE "inventory"
ADD CONSTRAINT "inventory_reserved_non_negative"
CHECK ("reservedQuantity" >= 0);

ALTER TABLE "inventory"
ADD CONSTRAINT "inventory_reserved_within_quantity"
CHECK ("reservedQuantity" <= "quantity");

ALTER TABLE "inventory"
ADD CONSTRAINT "inventory_threshold_non_negative"
CHECK ("lowStockThreshold" >= 0);

-- STOCK MOVEMENTS

ALTER TABLE "stock_movements"
ADD CONSTRAINT "stock_movements_quantity_balance"
CHECK (
    "previousQuantity" + "quantityChange"
    = "resultingQuantity"
);

ALTER TABLE "stock_movements"
ADD CONSTRAINT "stock_movements_reserved_balance"
CHECK (
    "previousReservedQuantity"
    + "reservedQuantityChange"
    = "resultingReservedQuantity"
);

ALTER TABLE "stock_movements"
ADD CONSTRAINT "stock_movements_non_negative_balances"
CHECK (
    "previousQuantity" >= 0
    AND "resultingQuantity" >= 0
    AND "previousReservedQuantity" >= 0
    AND "resultingReservedQuantity" >= 0
);

ALTER TABLE "stock_movements"
ADD CONSTRAINT "stock_movements_reserved_within_quantity"
CHECK (
    "previousReservedQuantity" <= "previousQuantity"
    AND "resultingReservedQuantity" <= "resultingQuantity"
);

ALTER TABLE "stock_movements"
ADD CONSTRAINT "stock_movements_requires_change"
CHECK (
    "quantityChange" <> 0
    OR "reservedQuantityChange" <> 0
);

-- ======================================================
-- PARTIAL UNIQUE INDEXES
-- ======================================================

-- Maximum one default variant per product.

CREATE UNIQUE INDEX "product_variants_one_default_per_product"
ON "product_variants" ("productId")
WHERE "isDefault" = TRUE;

-- Maximum one active 3D model per product.

CREATE UNIQUE INDEX "model_assets_one_active_per_product"
ON "model_assets" ("productId")
WHERE "isActive" = TRUE;

-- Maximum one primary image per product.

CREATE UNIQUE INDEX "product_media_one_primary_per_product"
ON "product_media" ("productId")
WHERE "isPrimary" = TRUE;
