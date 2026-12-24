import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
  BadRequestException,
  ConflictException,
  NotFoundException,
  Header,
} from '@nestjs/common';

import { ApiTags, ApiCookieAuth } from '@nestjs/swagger';

import { ADMIN_SESSION_COOKIE } from '@aether/shared';

import { PrismaService } from '../database/prisma.service';

import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CsrfGuard } from '../auth/guards/csrf.guard';

import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { ProductDto } from './product.dto';

@ApiTags('Admin - Products')
@ApiCookieAuth(ADMIN_SESSION_COOKIE)
@Controller('admin/products')
@UseGuards(SessionAuthGuard, PermissionsGuard, CsrfGuard)
export class AdminProductsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('catalogue:read')
  async findAll() {
    const [products, categories] = await Promise.all([
      this.prisma.product.findMany({
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        include: {
          category: {
            select: {
              id: true,
              name: true,
            },
          },
          media: {
            where: {
              isPrimary: true,
              type: 'IMAGE',
            },
            take: 1,
            select: {
              url: true,
              altText: true,
            },
          },
          _count: {
            select: {
              variants: true,
            },
          },
        },
      }),

      this.prisma.category.findMany({
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        select: {
          id: true,
          name: true,
          isActive: true,
        },
      }),
    ]);

    return {
      products,
      categories,
    };
  }

  @Post()
  @RequirePermissions('catalogue:write')
  async create(@Body() dto: ProductDto) {
    if (dto.status !== 'DRAFT') {
      throw new BadRequestException('New products must be created as drafts.');
    }

    await this.validateProduct(dto);

    try {
      return await this.prisma.product.create({
        data: {
          ...this.productData(dto),
          basePrice: 0,
          currency: 'USD',
          publishedAt: null,
        },
      });
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  @Put(':id')
  @RequirePermissions('catalogue:write')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ProductDto,
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException('Product not found.');
    }

    await this.validateProduct(dto, id);

    let basePrice = product.basePrice;

    if (dto.status === 'ACTIVE') {
      const cheapestVariant = await this.prisma.productVariant.findFirst({
        where: {
          productId: id,
          isActive: true,
          finish: {
            isActive: true,
          },
          material: {
            isActive: true,
          },
        },
        orderBy: {
          price: 'asc',
        },
        select: {
          price: true,
        },
      });

      if (!cheapestVariant) {
        throw new BadRequestException(
          'Add at least one active variant before publishing.',
        );
      }

      basePrice = cheapestVariant.price;
    }

    try {
      return await this.prisma.product.update({
        where: { id },
        data: {
          ...this.productData(dto),
          basePrice,
          publishedAt:
            dto.status === 'ACTIVE'
              ? (product.publishedAt ?? new Date())
              : null,
        },
      });
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  private productData(dto: ProductDto) {
    return {
      name: dto.name.trim(),
      slug: dto.slug,
      categoryId: dto.categoryId,
      tagline: dto.tagline.trim() || null,
      shortDescription: dto.shortDescription.trim() || null,
      description: dto.description.trim() || null,
      status: dto.status,
      isFeatured: dto.isFeatured,
      isConfigurable: dto.isConfigurable,
      sortOrder: dto.sortOrder,
    };
  }

  private async validateProduct(dto: ProductDto, productId?: string) {
    if (!dto.name.trim()) {
      throw new BadRequestException('Product name is required.');
    }

    const category = await this.prisma.category.findUnique({
      where: {
        id: dto.categoryId,
      },
    });

    if (!category) {
      throw new BadRequestException('Invalid product category.');
    }

    if (dto.status === 'ACTIVE' && !category.isActive) {
      throw new BadRequestException(
        'Published products require an active category.',
      );
    }

    const existing = await this.prisma.product.findUnique({
      where: {
        slug: dto.slug,
      },
      select: {
        id: true,
      },
    });

    if (existing && existing.id !== productId) {
      throw new ConflictException('A product with this slug already exists.');
    }
  }

  private handleDatabaseError(error: unknown): never {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      if (error.code === 'P2002') {
        throw new ConflictException('A product with this slug already exists.');
      }

      if (error.code === 'P2025') {
        throw new NotFoundException('Product not found.');
      }
    }

    throw error;
  }
}
