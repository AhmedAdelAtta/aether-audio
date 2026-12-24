import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';

import {
  IsOptional,
  IsString,
  IsUUID,
  IsBoolean,
  IsInt,
  Min,
  Max,
  MaxLength,
} from 'class-validator';

import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';

import { PrismaService } from '../database/prisma.service';

import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CsrfGuard } from '../auth/guards/csrf.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

import type {} from 'multer';

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const uploadOptions = {
  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: 1,
  },
};

class UpdateMediaDto {
  @IsOptional()
  @IsUUID()
  finishId?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  altText?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  caption?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100000)
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}

@ApiTags('Admin - Product Media')
@Controller('admin/products/:productId/media')
@UseGuards(SessionAuthGuard, PermissionsGuard, CsrfGuard)
export class ProductMediaController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @RequirePermissions('media:read')
  async findAll(@Param('productId', ParseUUIDPipe) productId: string) {
    const product = await this.getProduct(productId);

    const [media, finishes] = await Promise.all([
      this.prisma.productMedia.findMany({
        where: { productId },
        include: { finish: true },
        orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }],
      }),

      this.prisma.finish.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: 'asc' },
      }),
    ]);

    return {
      product,
      media,
      finishes,
    };
  }

  @Post('upload')
  @RequirePermissions('media:write')
  @UseInterceptors(FileInterceptor('file', uploadOptions))
  async upload(
    @Param('productId', ParseUUIDPipe) productId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('purpose') purpose: string,
  ) {
    const product = await this.getProduct(productId);

    if (purpose !== 'PRODUCT' && purpose !== 'STUDIO') {
      throw new BadRequestException('Invalid image purpose.');
    }

    const asset = await this.saveFile(productId, file, purpose);

    try {
      return await this.prisma.$transaction(async (tx) => {
        const existing = await tx.productMedia.findFirst({
          where: {
            productId,
            isPrimary: true,
          },
        });

        const last = await tx.productMedia.aggregate({
          where: { productId },
          _max: { sortOrder: true },
        });

        return tx.productMedia.create({
          data: {
            productId,
            type: 'IMAGE',
            ...asset,
            altText: product.name,
            isPrimary: !existing && purpose === 'PRODUCT',
            sortOrder: (last._max.sortOrder ?? 0) + 1,
          },
        });
      });
    } catch (error) {
      await this.removeUploadedFile(asset.storageKey);
      throw error;
    }
  }

  @Patch(':mediaId')
  @RequirePermissions('media:write')
  async update(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('mediaId', ParseUUIDPipe) mediaId: string,
    @Body() dto: UpdateMediaDto,
  ) {
    const media = await this.getMedia(productId, mediaId);

    if (dto.finishId) {
      const finish = await this.prisma.finish.findUnique({
        where: { id: dto.finishId },
      });

      if (!finish?.isActive) {
        throw new BadRequestException('Invalid or inactive finish.');
      }
    }

    if (
      dto.isPrimary &&
      (media.type !== 'IMAGE' || media.storageKey?.startsWith('studio/'))
    ) {
      throw new BadRequestException(
        'Only regular product images can be primary.',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.isPrimary) {
        await tx.productMedia.updateMany({
          where: {
            productId,
            isPrimary: true,
          },
          data: { isPrimary: false },
        });
      }

      return tx.productMedia.update({
        where: { id: mediaId },
        data: {
          finishId: dto.finishId,
          altText: dto.altText,
          caption: dto.caption,
          sortOrder: dto.sortOrder,
          isPrimary: dto.isPrimary ?? undefined,
        },
      });
    });
  }

  @Post(':mediaId/replace')
  @RequirePermissions('media:write')
  @UseInterceptors(FileInterceptor('file', uploadOptions))
  async replace(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('mediaId', ParseUUIDPipe) mediaId: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const existing = await this.getMedia(productId, mediaId);

    if (existing.type !== 'IMAGE') {
      throw new BadRequestException('Only images can be replaced here.');
    }

    const purpose = existing.storageKey?.startsWith('studio/')
      ? 'STUDIO'
      : 'PRODUCT';

    const asset = await this.saveFile(productId, file, purpose);

    let updated;

    try {
      updated = await this.prisma.productMedia.update({
        where: { id: mediaId },
        data: {
          ...asset,
          thumbnailUrl: null,
        },
      });
    } catch (error) {
      await this.removeUploadedFile(asset.storageKey);
      throw error;
    }

    await this.removeUploadedFile(existing.storageKey);

    return updated;
  }

  @Delete(':mediaId')
  @RequirePermissions('media:write')
  async remove(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('mediaId', ParseUUIDPipe) mediaId: string,
  ) {
    const existing = await this.getMedia(productId, mediaId);

    await this.prisma.$transaction(async (tx) => {
      await tx.productMedia.delete({
        where: { id: mediaId },
      });

      if (existing.isPrimary) {
        const next = await tx.productMedia.findFirst({
          where: {
            productId,
            type: 'IMAGE',
            OR: [
              { storageKey: null },
              {
                storageKey: {
                  not: { startsWith: 'studio/' },
                },
              },
            ],
          },
          orderBy: { sortOrder: 'asc' },
        });

        if (next) {
          await tx.productMedia.update({
            where: { id: next.id },
            data: { isPrimary: true },
          });
        }
      }
    });

    await this.removeUploadedFile(existing.storageKey);

    return { success: true };
  }

  private async getProduct(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found.');
    }

    return product;
  }

  private async getMedia(productId: string, mediaId: string) {
    const media = await this.prisma.productMedia.findFirst({
      where: {
        id: mediaId,
        productId,
      },
    });

    if (!media) {
      throw new NotFoundException('Image not found.');
    }

    return media;
  }

  private async saveFile(
    productId: string,
    file: Express.Multer.File,
    purpose: 'PRODUCT' | 'STUDIO',
  ) {
    if (!file?.buffer || file.size === 0 || file.size > MAX_IMAGE_SIZE) {
      throw new BadRequestException('Select an image smaller than 10 MB.');
    }

    const buffer = file.buffer;

    let extension: string;
    let mimeType: string;
    let width: number | null = null;
    let height: number | null = null;

    const isPng =
      buffer.length >= 33 &&
      buffer.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' &&
      buffer.toString('ascii', 12, 16) === 'IHDR';

    const isJpeg =
      buffer.length >= 4 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff &&
      buffer[buffer.length - 2] === 0xff &&
      buffer[buffer.length - 1] === 0xd9;

    const isWebp =
      buffer.length >= 20 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP' &&
      ['VP8 ', 'VP8L', 'VP8X'].includes(buffer.toString('ascii', 12, 16));

    if (isPng) {
      extension = 'png';
      mimeType = 'image/png';

      width = buffer.readUInt32BE(16);
      height = buffer.readUInt32BE(20);

      if (!width || !height || width > 12000 || height > 12000) {
        throw new BadRequestException(
          'Invalid or unsupported image dimensions.',
        );
      }
    } else if (isJpeg) {
      extension = 'jpg';
      mimeType = 'image/jpeg';
    } else if (isWebp) {
      extension = 'webp';
      mimeType = 'image/webp';
    } else {
      throw new BadRequestException(
        'Only PNG, JPEG and WebP images are supported.',
      );
    }

    const directory =
      purpose === 'STUDIO'
        ? `studio/uploads/${productId}`
        : `products/uploads/${productId}`;

    const filename = `${randomUUID()}.${extension}`;
    const storageKey = `${directory}/${filename}`;

    const storageRoot = resolve(process.cwd(), 'storage');

    await mkdir(resolve(storageRoot, directory), { recursive: true });

    await writeFile(resolve(storageRoot, storageKey), buffer, { flag: 'wx' });

    return {
      storageKey,
      url: `/assets/${storageKey}`,
      mimeType,
      fileSize: file.size,
      width,
      height,
    };
  }

  private async removeUploadedFile(storageKey: string | null) {
    // Only delete dashboard-uploaded images.
    // Original seed assets remain untouched.

    if (
      !storageKey ||
      !/^(products|studio)\/uploads\/[a-f0-9-]{36}\/[a-f0-9-]{36}\.(png|jpg|webp)$/.test(
        storageKey,
      )
    ) {
      return;
    }

    try {
      await unlink(resolve(process.cwd(), 'storage', storageKey));
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        return;
      }

      console.warn('Unable to remove unused media file:', storageKey);
    }
  }
}
