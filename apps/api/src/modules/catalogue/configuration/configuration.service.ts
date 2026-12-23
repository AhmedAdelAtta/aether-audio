import {
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import type { CatalogueConfigurationResponse } from '@aether/shared';

import { PrismaService } from '../../database/prisma.service';

import type { ConfigureProductDto } from '../dto/configure-product.dto';

import {
  publicProductWhere,
  publicVariantWhere,
} from '../queries/catalogue.where';

import { variantSelect } from '../queries/product.select';

import { mapVariant, canPurchaseQuantity } from '../mappers/variant.mapper';

@Injectable()
export class ConfigurationService {
  constructor(private readonly prisma: PrismaService) {}

  async configure(
    slug: string,
    request: ConfigureProductDto,
  ): Promise<CatalogueConfigurationResponse> {
    const { finishSlug, materialSlug, quantity = 1 } = request;

    const product = await this.prisma.product.findFirst({
      where: {
        ...publicProductWhere(),
        slug,
      },

      select: {
        id: true,
        name: true,
        slug: true,
        currency: true,

        variants: {
          where: {
            AND: [
              publicVariantWhere(),
              {
                finish: {
                  slug: finishSlug,
                },

                material: {
                  slug: materialSlug,
                },
              },
            ],
          },

          select: variantSelect,
          take: 1,
        },
      },
    });

    if (!product) {
      throw new NotFoundException(`Product "${slug}" was not found.`);
    }

    const selectedVariant = product.variants[0];

    if (!selectedVariant) {
      throw new UnprocessableEntityException(
        'The selected finish and material combination is not available for this product.',
      );
    }

    const variant = mapVariant(selectedVariant, product.currency);

    const unitPrice = selectedVariant.price;

    const subtotal = unitPrice * quantity;

    const canPurchase = canPurchaseQuantity(
      selectedVariant.inventory,
      quantity,
    );

    return {
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,

      variant,

      quantity,
      unitPrice,
      subtotal,

      currency: product.currency,

      canPurchase,
    };
  }
}
