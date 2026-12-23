import type { PrismaClient } from '../../src/generated/prisma/client';

import * as storefrontCatalogue from '../../../storefront/src/data/products';

import { media, modelAsset } from './media.data';

import { getAssetUrl, getImageMetadata, getModelMetadata } from './asset.utils';

interface StorefrontProduct {
  id: string;
  tagline: string;
  description: string;
}

function isStorefrontProduct(value: unknown): value is StorefrontProduct {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const product = value as Record<string, unknown>;

  return (
    typeof product.id === 'string' &&
    typeof product.tagline === 'string' &&
    typeof product.description === 'string'
  );
}

function getStorefrontProducts(): StorefrontProduct[] {
  const candidates = Object.values(storefrontCatalogue).filter(
    (value): value is StorefrontProduct[] =>
      Array.isArray(value) &&
      value.length > 0 &&
      value.every(isStorefrontProduct),
  );

  const products = candidates.find((items) =>
    ['aether-one', 'aether-pro', 'aether-air'].every((id) =>
      items.some((item) => item.id === id),
    ),
  );

  if (!products) {
    throw new Error(
      'Unable to identify the existing storefront product catalogue.',
    );
  }

  return products;
}

export async function seedMedia(prisma: PrismaClient): Promise<void> {
  const storefrontProducts = getStorefrontProducts();

  // Validate assets before opening the transaction.

  const preparedMedia = await Promise.all(
    media.map(async (item) => ({
      ...item,
      metadata: await getImageMetadata(item.storageKey),
    })),
  );

  const modelMetadata = await getModelMetadata(modelAsset.storageKey);

  await prisma.$transaction(
    async (tx) => {
      console.log('Seeding product content...');

      for (const source of storefrontProducts) {
        const product = await tx.product.findUnique({
          where: {
            slug: source.id,
          },
        });

        if (!product) {
          throw new Error(`Product not found: ${source.id}`);
        }

        // Only populate missing content.
        // Preserve future administrator changes.

        await tx.product.update({
          where: {
            id: product.id,
          },
          data: {
            ...(product.tagline === null ? { tagline: source.tagline } : {}),

            ...(product.description === null
              ? { description: source.description }
              : {}),
          },
        });

        console.log(`  ${product.name}`);
      }

      console.log('Seeding product media...');

      for (const item of preparedMedia) {
        const product = await tx.product.findUniqueOrThrow({
          where: {
            slug: item.productSlug,
          },
        });

        const existingMedia = await tx.productMedia.findFirst({
          where: {
            productId: product.id,
            storageKey: item.storageKey,
          },
        });

        if (existingMedia) {
          continue;
        }

        const finish = item.finishSlug
          ? await tx.finish.findUniqueOrThrow({
              where: {
                slug: item.finishSlug,
              },
            })
          : null;

        const existingPrimary = await tx.productMedia.findFirst({
          where: {
            productId: product.id,
            isPrimary: true,
          },
        });

        await tx.productMedia.create({
          data: {
            productId: product.id,
            finishId: finish?.id ?? null,
            type: 'IMAGE',
            url: getAssetUrl(item.storageKey),
            storageKey: item.storageKey,
            altText: item.altText,
            sortOrder: item.sortOrder,
            isPrimary: Boolean(item.isPrimary) && !existingPrimary,
            ...item.metadata,
          },
        });

        console.log(`  ${item.storageKey}`);
      }

      console.log('Seeding 3D model asset...');

      const product = await tx.product.findUniqueOrThrow({
        where: {
          slug: modelAsset.productSlug,
        },
      });

      await tx.modelAsset.upsert({
        where: {
          productId_version: {
            productId: product.id,
            version: modelAsset.version,
          },
        },

        update: {},

        create: {
          productId: product.id,
          name: modelAsset.name,
          version: modelAsset.version,
          url: getAssetUrl(modelAsset.storageKey),
          storageKey: modelAsset.storageKey,
          ...modelMetadata,

          // Activate after verifying the
          // existing configurator mappings.

          isActive: false,
          isConfiguratorReady: false,
        },
      });
    },
    {
      maxWait: 10000,
      timeout: 60000,
    },
  );

  console.log('Media seeding completed.');
}
