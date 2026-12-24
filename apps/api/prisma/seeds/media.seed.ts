import type { PrismaClient } from '../../src/generated/prisma/client';

import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { media, modelAsset } from './media.data';

import { getAssetUrl, getImageMetadata, getModelMetadata } from './asset.utils';

interface SeedProductContent {
  id: string;
  tagline: string;
  description: string;
}

function isSeedProductContent(value: unknown): value is SeedProductContent {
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

async function getSeedProductContents(): Promise<SeedProductContent[]> {
  const contentPath = resolve(
    process.cwd(),
    'prisma/seeds/product-content.json',
  );

  const raw = await readFile(contentPath, 'utf8');

  const content: unknown = JSON.parse(raw);

  if (!Array.isArray(content) || !content.every(isSeedProductContent)) {
    throw new Error('Invalid product seed content.');
  }

  const requiredIds = ['aether-one', 'aether-pro', 'aether-air'];

  if (
    content.length !== requiredIds.length ||
    !requiredIds.every((id) => content.some((product) => product.id === id))
  ) {
    throw new Error('Product seed content is missing required products.');
  }

  return content;
}

export async function seedMedia(prisma: PrismaClient): Promise<void> {
  const seedProductContents = await getSeedProductContents();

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

      for (const source of seedProductContents) {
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

      const existingActiveModel = await tx.modelAsset.findFirst({
        where: {
          productId: product.id,
          isActive: true,
        },
        select: {
          id: true,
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

          isActive: product.isConfigurable && !existingActiveModel,
          isConfiguratorReady: product.isConfigurable,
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
