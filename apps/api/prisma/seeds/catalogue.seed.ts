import type { PrismaClient } from '../../src/generated/prisma/client';

import {
  categories,
  finishes,
  materials,
  products,
  INITIAL_STOCK,
  LOW_STOCK_THRESHOLD,
} from './catalogue.data';

export async function seedCatalogue(prisma: PrismaClient): Promise<void> {
  await prisma.$transaction(
    async (tx) => {
      console.log('Seeding categories...');

      const categoryIds = new Map<string, string>();

      for (const category of categories) {
        const record = await tx.category.upsert({
          where: {
            slug: category.slug,
          },
          update: {},
          create: {
            name: category.name,
            slug: category.slug,
            sortOrder: category.sortOrder,
            isActive: true,
          },
        });

        categoryIds.set(category.slug, record.id);
      }

      console.log('Seeding finishes...');

      const finishIds = new Map<string, string>();

      for (const finish of finishes) {
        const record = await tx.finish.upsert({
          where: {
            slug: finish.slug,
          },
          update: {},
          create: {
            name: finish.name,
            slug: finish.slug,
            hexColor: finish.hexColor,
            sortOrder: finish.sortOrder,
            isActive: true,
          },
        });

        finishIds.set(finish.slug, record.id);
      }

      console.log('Seeding materials...');

      const materialIds = new Map<string, string>();

      for (const material of materials) {
        const record = await tx.material.upsert({
          where: {
            slug: material.slug,
          },
          update: {},
          create: {
            name: material.name,
            slug: material.slug,
            sortOrder: material.sortOrder,
            isActive: true,
          },
        });

        materialIds.set(material.slug, record.id);
      }

      console.log('Seeding products...');

      for (const product of products) {
        const categoryId = categoryIds.get(product.category);

        if (!categoryId) {
          throw new Error(`Category not found: ${product.category}`);
        }

        const productRecord = await tx.product.upsert({
          where: {
            slug: product.slug,
          },
          update: {},
          create: {
            categoryId,
            name: product.name,
            slug: product.slug,
            basePrice: product.basePrice,
            currency: 'USD',
            status: 'ACTIVE',
            isFeatured: product.isFeatured,
            isConfigurable: product.isConfigurable,
            sortOrder: product.sortOrder,
            publishedAt: new Date(),
          },
        });

        console.log(`  ${product.name}`);

        let sortOrder = 0;

        let hasDefaultVariant =
          (await tx.productVariant.count({
            where: {
              productId: productRecord.id,
              isDefault: true,
            },
          })) > 0;

        for (const finishSlug of product.finishes) {
          const finishId = finishIds.get(finishSlug);

          const finish = finishes.find((item) => item.slug === finishSlug);

          if (!finishId || !finish) {
            throw new Error(`Finish not found: ${finishSlug}`);
          }

          for (const materialOption of product.materials) {
            const materialId = materialIds.get(materialOption.slug);

            const material = materials.find(
              (item) => item.slug === materialOption.slug,
            );

            if (!materialId || !material) {
              throw new Error(`Material not found: ${materialOption.slug}`);
            }

            sortOrder += 1;

            const sku = [product.code, finish.code, material.code].join('-');

            const isDefault =
              !hasDefaultVariant &&
              finishSlug === product.defaultFinish &&
              materialOption.slug === product.defaultMaterial;

            const variant = await tx.productVariant.upsert({
              where: {
                productId_finishId_materialId: {
                  productId: productRecord.id,
                  finishId,
                  materialId,
                },
              },
              update: {},
              create: {
                productId: productRecord.id,
                finishId,
                materialId,
                sku,
                price: materialOption.price,
                isActive: true,
                isDefault,
                sortOrder,
              },
            });

            if (variant.isDefault) {
              hasDefaultVariant = true;
            }

            const existingInventory = await tx.inventory.findUnique({
              where: {
                variantId: variant.id,
              },
            });

            if (!existingInventory) {
              const inventory = await tx.inventory.create({
                data: {
                  variantId: variant.id,
                  quantity: INITIAL_STOCK,
                  reservedQuantity: 0,
                  lowStockThreshold: LOW_STOCK_THRESHOLD,
                  trackInventory: true,
                  allowBackorder: false,
                },
              });

              await tx.stockMovement.create({
                data: {
                  inventoryId: inventory.id,
                  type: 'INITIAL',
                  quantityChange: INITIAL_STOCK,
                  reservedQuantityChange: 0,
                  previousQuantity: 0,
                  resultingQuantity: INITIAL_STOCK,
                  previousReservedQuantity: 0,
                  resultingReservedQuantity: 0,
                  reference: 'INITIAL_SEED',
                  reason: 'Initial development inventory',
                },
              });
            }

            console.log(`    Variant: ${variant.sku}`);
          }
        }

        for (const [index, specification] of product.specifications.entries()) {
          const value = specification.value;

          const valueType =
            typeof value === 'number'
              ? 'NUMBER'
              : typeof value === 'boolean'
                ? 'BOOLEAN'
                : 'TEXT';

          await tx.productSpecification.upsert({
            where: {
              productId_key: {
                productId: productRecord.id,
                key: specification.key,
              },
            },
            update: {},
            create: {
              productId: productRecord.id,
              key: specification.key,
              label: specification.label,
              group: specification.group,
              valueType,
              textValue: typeof value === 'string' ? value : null,
              numberValue: typeof value === 'number' ? value : null,
              booleanValue: typeof value === 'boolean' ? value : null,
              unit: specification.unit ?? null,
              isComparable: true,
              sortOrder: index + 1,
            },
          });
        }
      }
    },
    {
      maxWait: 10000,
      timeout: 60000,
    },
  );

  console.log('Catalogue seeding completed.');
}
