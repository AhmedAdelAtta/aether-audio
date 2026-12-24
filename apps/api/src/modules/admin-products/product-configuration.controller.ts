import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
  Header,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { ApiTags } from '@nestjs/swagger';

import { PrismaService } from '../database/prisma.service';

import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CsrfGuard } from '../auth/guards/csrf.guard';

import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { VariantDto, SpecificationDto } from './product-configuration.dto';

@ApiTags('Admin - Product Configuration')
@Controller('admin/products/:productId')
@UseGuards(SessionAuthGuard, PermissionsGuard, CsrfGuard)
export class ProductConfigurationController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('configuration')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('catalogue:read', 'inventory:read')
  async getConfiguration(@Param('productId', ParseUUIDPipe) productId: string) {
    const [product, finishes, materials] = await Promise.all([
      this.prisma.product.findUnique({
        where: { id: productId },
        include: {
          variants: {
            orderBy: [{ sortOrder: 'asc' }, { sku: 'asc' }],
            include: {
              finish: true,
              material: true,
              inventory: true,
            },
          },
          specifications: {
            orderBy: { sortOrder: 'asc' },
          },
        },
      }),

      this.prisma.finish.findMany({
        orderBy: { sortOrder: 'asc' },
      }),

      this.prisma.material.findMany({
        orderBy: { sortOrder: 'asc' },
      }),
    ]);

    if (!product) {
      throw new NotFoundException('Product not found.');
    }

    return { product, finishes, materials };
  }

  @Post('variants')
  @RequirePermissions('catalogue:write', 'inventory:write')
  createVariant(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: VariantDto,
  ) {
    return this.saveVariant(productId, dto);
  }

  @Put('variants/:id')
  @RequirePermissions('catalogue:write', 'inventory:write')
  updateVariant(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: VariantDto,
  ) {
    return this.saveVariant(productId, dto, id);
  }

  private async saveVariant(productId: string, dto: VariantDto, id?: string) {
    if (dto.compareAtPrice != null && dto.compareAtPrice <= dto.price) {
      throw new BadRequestException(
        'Original price must exceed the selling price.',
      );
    }

    if (dto.isDefault && !dto.isActive) {
      throw new BadRequestException('The default variant must be active.');
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const product = await tx.product.findUnique({
          where: { id: productId },
        });

        if (!product) {
          throw new NotFoundException('Product not found.');
        }

        const finish = await tx.finish.findUnique({
          where: { id: dto.finishId },
        });

        const material = await tx.material.findUnique({
          where: { id: dto.materialId },
        });

        if (!finish || !material) {
          throw new BadRequestException('Invalid finish or material.');
        }

        if (dto.isActive && (!finish.isActive || !material.isActive)) {
          throw new BadRequestException(
            'Active variants require an active finish and material.',
          );
        }

        const existing = id
          ? await tx.productVariant.findFirst({
              where: { id, productId },
              include: { inventory: true },
            })
          : null;

        if (id && !existing) {
          throw new NotFoundException('Variant not found.');
        }

        const reserved = existing?.inventory?.reservedQuantity ?? 0;

        if (dto.quantity < reserved) {
          throw new BadRequestException(
            `Quantity cannot be below the ${reserved} reserved units.`,
          );
        }

        if (dto.isDefault) {
          await tx.productVariant.updateMany({
            where: {
              productId,
              isDefault: true,
            },
            data: { isDefault: false },
          });
        }

        const data = {
          finishId: dto.finishId,
          materialId: dto.materialId,
          sku: dto.sku.trim().toUpperCase(),
          price: dto.price,
          compareAtPrice: dto.compareAtPrice ?? null,
          weightGrams: dto.weightGrams ?? null,
          isActive: dto.isActive,
          isDefault: dto.isDefault,
          sortOrder: dto.sortOrder,
        };

        const variant = id
          ? await tx.productVariant.update({
              where: { id },
              data,
            })
          : await tx.productVariant.create({
              data: {
                ...data,
                productId,
              },
            });

        const inventoryData = {
          quantity: dto.quantity,
          lowStockThreshold: dto.lowStockThreshold,
          trackInventory: dto.trackInventory,
          allowBackorder: dto.allowBackorder,
        };

        const inventory = await tx.inventory.upsert({
          where: { variantId: variant.id },
          create: {
            ...inventoryData,
            variantId: variant.id,
          },
          update: inventoryData,
        });

        const previousQuantity = existing?.inventory?.quantity ?? 0;

        if (!existing?.inventory || previousQuantity !== dto.quantity) {
          await tx.stockMovement.create({
            data: {
              inventoryId: inventory.id,
              type: existing?.inventory ? 'ADJUSTMENT' : 'INITIAL',
              quantityChange: dto.quantity - previousQuantity,
              reservedQuantityChange: 0,
              previousQuantity,
              resultingQuantity: dto.quantity,
              previousReservedQuantity: reserved,
              resultingReservedQuantity: reserved,
              reason: 'Admin inventory update',
            },
          });
        }

        const eligibleVariants = await tx.productVariant.findMany({
          where: {
            productId,
            isActive: true,
            finish: { isActive: true },
            material: { isActive: true },
          },
          orderBy: [{ price: 'asc' }, { sortOrder: 'asc' }],
        });

        if (product.status === 'ACTIVE' && eligibleVariants.length === 0) {
          throw new BadRequestException(
            'A published product must retain at least one active variant.',
          );
        }

        const defaultVariant = eligibleVariants.find((item) => item.isDefault);

        if (!defaultVariant) {
          await tx.productVariant.updateMany({
            where: { productId, isDefault: true },
            data: { isDefault: false },
          });

          if (eligibleVariants[0]) {
            await tx.productVariant.update({
              where: { id: eligibleVariants[0].id },
              data: { isDefault: true },
            });
          }
        }

        await tx.product.update({
          where: { id: productId },
          data: {
            basePrice: eligibleVariants[0]?.price ?? 0,
          },
        });

        return { success: true };
      });
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  @Post('specifications')
  @RequirePermissions('catalogue:write')
  createSpecification(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: SpecificationDto,
  ) {
    return this.saveSpecification(productId, dto);
  }

  @Put('specifications/:id')
  @RequirePermissions('catalogue:write')
  updateSpecification(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SpecificationDto,
  ) {
    return this.saveSpecification(productId, dto, id);
  }

  @Delete('specifications/:id')
  @RequirePermissions('catalogue:write')
  async deleteSpecification(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const result = await this.prisma.productSpecification.deleteMany({
      where: { id, productId },
    });

    if (!result.count) {
      throw new NotFoundException('Specification not found.');
    }

    return { success: true };
  }

  private async saveSpecification(
    productId: string,
    dto: SpecificationDto,
    id?: string,
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found.');
    }

    if (!dto.label.trim()) {
      throw new BadRequestException('Label is required.');
    }

    if (dto.valueType === 'TEXT' && !dto.textValue?.trim()) {
      throw new BadRequestException('A text value is required.');
    }

    if (dto.valueType === 'NUMBER' && dto.numberValue == null) {
      throw new BadRequestException('A numeric value is required.');
    }

    if (dto.valueType === 'BOOLEAN' && typeof dto.booleanValue !== 'boolean') {
      throw new BadRequestException('A boolean value is required.');
    }

    const data = {
      key: dto.key,
      label: dto.label.trim(),
      group: dto.group.trim() || null,
      valueType: dto.valueType,
      textValue: dto.valueType === 'TEXT' ? dto.textValue?.trim() : null,
      numberValue: dto.valueType === 'NUMBER' ? dto.numberValue : null,
      booleanValue: dto.valueType === 'BOOLEAN' ? dto.booleanValue : null,
      unit: dto.unit.trim() || null,
      isComparable: dto.isComparable,
      sortOrder: dto.sortOrder,
    };

    try {
      if (id) {
        const result = await this.prisma.productSpecification.updateMany({
          where: { id, productId },
          data,
        });

        if (!result.count) {
          throw new NotFoundException('Specification not found.');
        }

        return { success: true };
      }

      return await this.prisma.productSpecification.create({
        data: {
          ...data,
          productId,
        },
      });
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  private handleDatabaseError(error: unknown): never {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      if (error.code === 'P2002') {
        throw new ConflictException(
          'This SKU, variant combination or specification key already exists.',
        );
      }

      if (error.code === 'P2025') {
        throw new NotFoundException('Record not found.');
      }
    }

    throw error;
  }
}
