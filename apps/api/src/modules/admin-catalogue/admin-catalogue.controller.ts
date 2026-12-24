import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
  Header,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { ApiTags, ApiCookieAuth } from '@nestjs/swagger';

import { ADMIN_SESSION_COOKIE } from '@aether/shared';

import { PrismaService } from '../database/prisma.service';

import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CsrfGuard } from '../auth/guards/csrf.guard';

import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import { CatalogueItemDto } from './catalogue-item.dto';

@ApiTags('Admin - Catalogue')
@ApiCookieAuth(ADMIN_SESSION_COOKIE)
@Controller('admin/catalogue')
@UseGuards(SessionAuthGuard, PermissionsGuard, CsrfGuard)
export class AdminCatalogueController {
  constructor(private readonly prisma: PrismaService) {}

  @Get(':kind')
  @Header('Cache-Control', 'no-store')
  @RequirePermissions('catalogue:read')
  async findAll(@Param('kind') kind: string) {
    const orderBy = [{ sortOrder: 'asc' as const }, { name: 'asc' as const }];

    switch (kind) {
      case 'categories':
        return this.prisma.category.findMany({
          orderBy,
        });

      case 'finishes':
        return this.prisma.finish.findMany({
          orderBy,
        });

      case 'materials':
        return this.prisma.material.findMany({
          orderBy,
        });

      default:
        throw new NotFoundException('Catalogue type not found.');
    }
  }

  @Post(':kind')
  @RequirePermissions('catalogue:write')
  async create(@Param('kind') kind: string, @Body() dto: CatalogueItemDto) {
    const data = this.getData(kind, dto);

    try {
      switch (kind) {
        case 'categories':
          return await this.prisma.category.create({
            data,
          });

        case 'finishes':
          return await this.prisma.finish.create({
            data: {
              ...data,
              hexColor: this.getHexColor(dto),
            },
          });

        case 'materials':
          return await this.prisma.material.create({
            data,
          });

        default:
          throw new NotFoundException('Catalogue type not found.');
      }
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  @Put(':kind/:id')
  @RequirePermissions('catalogue:write')
  async update(
    @Param('kind') kind: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CatalogueItemDto,
  ) {
    const data = this.getData(kind, dto);

    try {
      switch (kind) {
        case 'categories':
          return await this.prisma.category.update({
            where: { id },
            data,
          });

        case 'finishes':
          return await this.prisma.finish.update({
            where: { id },
            data: {
              ...data,
              hexColor: this.getHexColor(dto),
            },
          });

        case 'materials':
          return await this.prisma.material.update({
            where: { id },
            data,
          });

        default:
          throw new NotFoundException('Catalogue type not found.');
      }
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  private getData(kind: string, dto: CatalogueItemDto) {
    if (!['categories', 'finishes', 'materials'].includes(kind)) {
      throw new NotFoundException('Catalogue type not found.');
    }

    const name = dto.name.trim();
    const maxLength = kind === 'finishes' ? 100 : 120;

    if (!name) {
      throw new BadRequestException('Name is required.');
    }

    if (name.length > maxLength || dto.slug.length > maxLength) {
      throw new BadRequestException(
        `Name and slug cannot exceed ${maxLength} characters.`,
      );
    }

    return {
      name,
      slug: dto.slug,
      description: dto.description.trim() || null,
      isActive: dto.isActive,
      sortOrder: dto.sortOrder,
    };
  }

  private getHexColor(dto: CatalogueItemDto) {
    if (!dto.hexColor) {
      throw new BadRequestException('A colour is required for finishes.');
    }

    return dto.hexColor.toLowerCase();
  }

  private handleDatabaseError(error: unknown): never {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      if (error.code === 'P2002') {
        throw new ConflictException('An item with this slug already exists.');
      }

      if (error.code === 'P2025') {
        throw new NotFoundException('Catalogue item not found.');
      }
    }

    throw error;
  }
}
