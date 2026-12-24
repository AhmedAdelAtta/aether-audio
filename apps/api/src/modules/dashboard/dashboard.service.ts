import { Injectable } from '@nestjs/common';

import type { DashboardOverview } from '@aether/shared';

import { PrismaService } from '../database/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(): Promise<DashboardOverview> {
    const now = new Date();

    const publishedWhere = {
      status: 'ACTIVE' as const,
      publishedAt: {
        lte: now,
      },
      category: {
        isActive: true,
      },
    };

    const [
      totalProducts,
      publishedProducts,
      activeProducts,
      draftProducts,
      archivedProducts,
      featuredProducts,
      configurableProducts,
      categories,
      activeCategories,
      finishes,
      activeFinishes,
      materials,
      activeMaterials,
      variants,
      activeVariants,
      inventoryVariants,
      media,
      models,
      activeModels,
      studioReadyModels,
      homepage,
      settings,
    ] = await this.prisma.$transaction([
      this.prisma.product.count(),

      this.prisma.product.count({
        where: publishedWhere,
      }),

      this.prisma.product.count({
        where: {
          status: 'ACTIVE',
        },
      }),

      this.prisma.product.count({
        where: {
          status: 'DRAFT',
        },
      }),

      this.prisma.product.count({
        where: {
          status: 'ARCHIVED',
        },
      }),

      this.prisma.product.count({
        where: {
          ...publishedWhere,
          isFeatured: true,
        },
      }),

      this.prisma.product.count({
        where: {
          ...publishedWhere,
          isConfigurable: true,
        },
      }),

      this.prisma.category.count(),

      this.prisma.category.count({
        where: {
          isActive: true,
        },
      }),

      this.prisma.finish.count(),

      this.prisma.finish.count({
        where: {
          isActive: true,
        },
      }),

      this.prisma.material.count(),

      this.prisma.material.count({
        where: {
          isActive: true,
        },
      }),

      this.prisma.productVariant.count(),

      this.prisma.productVariant.count({
        where: {
          isActive: true,
        },
      }),

      this.prisma.productVariant.findMany({
        where: {
          isActive: true,

          product: publishedWhere,

          finish: {
            isActive: true,
          },

          material: {
            isActive: true,
          },
        },

        select: {
          inventory: {
            select: {
              quantity: true,
              reservedQuantity: true,
              lowStockThreshold: true,
              trackInventory: true,
              allowBackorder: true,
            },
          },
        },
      }),

      this.prisma.productMedia.findMany({
        select: {
          type: true,
          storageKey: true,
        },
      }),

      this.prisma.modelAsset.count(),

      this.prisma.modelAsset.count({
        where: {
          isActive: true,
        },
      }),

      this.prisma.modelAsset.count({
        where: {
          isActive: true,
          isConfiguratorReady: true,

          product: {
            ...publishedWhere,
            isConfigurable: true,
          },
        },
      }),

      this.prisma.homepageContent.findUnique({
        where: {
          id: 1,
        },

        select: {
          flagshipProductId: true,
          updatedAt: true,

          flagshipProduct: {
            select: {
              name: true,
              status: true,
              publishedAt: true,
              isConfigurable: true,

              category: {
                select: {
                  isActive: true,
                },
              },
            },
          },
        },
      }),

      this.prisma.storefrontSettings.findUnique({
        where: {
          id: 1,
        },

        select: {
          updatedAt: true,
        },
      }),
    ]);

    const inventory: DashboardOverview['inventory'] = {
      trackedVariants: 0,
      untrackedVariants: 0,
      missingInventory: 0,
      totalQuantity: 0,
      reservedQuantity: 0,
      availableQuantity: 0,
      inStock: 0,
      lowStock: 0,
      outOfStock: 0,
      backorderEnabled: 0,
    };

    for (const variant of inventoryVariants) {
      const stock = variant.inventory;

      if (!stock) {
        inventory.missingInventory += 1;
        continue;
      }

      if (!stock.trackInventory) {
        inventory.untrackedVariants += 1;
        continue;
      }

      inventory.trackedVariants += 1;

      if (stock.allowBackorder) {
        inventory.backorderEnabled += 1;
      }

      const available = Math.max(0, stock.quantity - stock.reservedQuantity);

      inventory.totalQuantity += stock.quantity;

      inventory.reservedQuantity += stock.reservedQuantity;

      inventory.availableQuantity += available;

      if (available === 0) {
        inventory.outOfStock += 1;
      } else if (available <= stock.lowStockThreshold) {
        inventory.lowStock += 1;
      } else {
        inventory.inStock += 1;
      }
    }

    const mediaStatistics: DashboardOverview['media'] = {
      total: media.length,
      productImages: 0,
      studioImages: 0,
      videos: 0,
      models,
      activeModels,
      studioReadyModels,
    };

    for (const asset of media) {
      if (asset.type === 'VIDEO') {
        mediaStatistics.videos += 1;
      } else if (asset.storageKey?.startsWith('studio/')) {
        mediaStatistics.studioImages += 1;
      } else {
        mediaStatistics.productImages += 1;
      }
    }

    const flagship = homepage?.flagshipProduct;

    const flagshipPublished = Boolean(
      flagship &&
      flagship.status === 'ACTIVE' &&
      flagship.category.isActive &&
      flagship.publishedAt &&
      flagship.publishedAt <= now,
    );

    return {
      products: {
        total: totalProducts,
        published: publishedProducts,
        unpublished: activeProducts - publishedProducts,
        draft: draftProducts,
        archived: archivedProducts,
        featured: featuredProducts,
        configurable: configurableProducts,
      },

      catalogue: {
        categories,
        activeCategories,
        finishes,
        activeFinishes,
        materials,
        activeMaterials,
      },

      variants: {
        total: variants,
        active: activeVariants,
        inactive: variants - activeVariants,
      },

      inventory,

      media: mediaStatistics,

      storefront: {
        homepageConfigured: Boolean(homepage),

        flagshipSelected: Boolean(homepage?.flagshipProductId),

        flagshipPublished,

        flagshipName: flagship?.name ?? null,

        studioReady: studioReadyModels > 0,

        settingsConfigured: Boolean(settings),

        homepageUpdatedAt: homepage?.updatedAt.toISOString() ?? null,

        settingsUpdatedAt: settings?.updatedAt.toISOString() ?? null,
      },

      generatedAt: new Date().toISOString(),
    };
  }
}
