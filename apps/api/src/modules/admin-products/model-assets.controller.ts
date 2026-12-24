import type {} from 'multer';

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
import { IsBoolean } from 'class-validator';

import { createHash, randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';

import { PrismaService } from '../database/prisma.service';

import { SessionAuthGuard } from '../auth/guards/session-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { CsrfGuard } from '../auth/guards/csrf.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';

const MAX_MODEL_SIZE = 25 * 1024 * 1024;

class ActivateModelDto {
  @IsBoolean()
  isConfiguratorReady!: boolean;
}

@ApiTags('Admin - 3D Assets')
@Controller('admin/products/:productId/models')
@UseGuards(SessionAuthGuard, PermissionsGuard, CsrfGuard)
export class ModelAssetsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @RequirePermissions('media:read')
  async findAll(@Param('productId', ParseUUIDPipe) productId: string) {
    const product = await this.getProduct(productId);

    const models = await this.prisma.modelAsset.findMany({
      where: { productId },
      orderBy: { version: 'desc' },
    });

    return { product, models };
  }

  @Post('upload')
  @RequirePermissions('media:write')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: MAX_MODEL_SIZE,
        files: 1,
      },
    }),
  )
  async upload(
    @Param('productId', ParseUUIDPipe) productId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('name') rawName: string,
  ) {
    await this.getProduct(productId);

    const name = typeof rawName === 'string' ? rawName.trim() : '';

    if (!name || name.length > 160) {
      throw new BadRequestException(
        'Enter a model name of up to 160 characters.',
      );
    }

    this.validateModel(file);

    const directory = `models/uploads/${productId}`;
    const storageKey = `${directory}/${randomUUID()}.glb`;
    const storageRoot = resolve(process.cwd(), 'storage');

    await mkdir(resolve(storageRoot, directory), { recursive: true });

    await writeFile(resolve(storageRoot, storageKey), file.buffer, {
      flag: 'wx',
    });

    try {
      return await this.prisma.$transaction(async (tx) => {
        const latest = await tx.modelAsset.aggregate({
          where: { productId },
          _max: { version: true },
        });

        return tx.modelAsset.create({
          data: {
            productId,
            name,
            version: (latest._max.version ?? 0) + 1,
            url: `/assets/${storageKey}`,
            storageKey,
            mimeType: 'model/gltf-binary',
            fileSize: file.size,
            checksum: createHash('sha256').update(file.buffer).digest('hex'),
            isActive: false,
            isConfiguratorReady: false,
          },
        });
      });
    } catch (error) {
      await this.removeUploadedFile(storageKey);
      throw error;
    }
  }

  @Patch(':modelId/activate')
  @RequirePermissions('media:write')
  async activate(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('modelId', ParseUUIDPipe) modelId: string,
    @Body() dto: ActivateModelDto,
  ) {
    const product = await this.getProduct(productId);

    await this.getModel(productId, modelId);

    if (dto.isConfiguratorReady && !product.isConfigurable) {
      throw new BadRequestException('This product is not configurable.');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.modelAsset.updateMany({
        where: {
          productId,
          isActive: true,
        },
        data: {
          isActive: false,
        },
      });

      return tx.modelAsset.update({
        where: { id: modelId },
        data: {
          isActive: true,
          isConfiguratorReady: dto.isConfiguratorReady,
        },
      });
    });
  }

  @Patch(':modelId/deactivate')
  @RequirePermissions('media:write')
  async deactivate(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('modelId', ParseUUIDPipe) modelId: string,
  ) {
    await this.getModel(productId, modelId);

    return this.prisma.modelAsset.update({
      where: { id: modelId },
      data: {
        isActive: false,
      },
    });
  }

  @Delete(':modelId')
  @RequirePermissions('media:write')
  async remove(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Param('modelId', ParseUUIDPipe) modelId: string,
  ) {
    const model = await this.getModel(productId, modelId);

    if (model.isActive) {
      throw new BadRequestException(
        'Deactivate this model before deleting it.',
      );
    }

    await this.prisma.modelAsset.delete({
      where: { id: modelId },
    });

    await this.removeUploadedFile(model.storageKey);

    return { success: true };
  }

  private async getProduct(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: {
        id: true,
        name: true,
        slug: true,
        isConfigurable: true,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found.');
    }

    return product;
  }

  private async getModel(productId: string, modelId: string) {
    const model = await this.prisma.modelAsset.findFirst({
      where: {
        id: modelId,
        productId,
      },
    });

    if (!model) {
      throw new NotFoundException('Model not found.');
    }

    return model;
  }

  private validateModel(file: Express.Multer.File) {
    if (!file?.buffer || file.size < 20 || file.size > MAX_MODEL_SIZE) {
      throw new BadRequestException('Select a GLB file no larger than 25 MB.');
    }

    const buffer = file.buffer;

    const validHeader =
      buffer.toString('ascii', 0, 4) === 'glTF' &&
      buffer.readUInt32LE(4) === 2 &&
      buffer.readUInt32LE(8) === buffer.length;

    if (!validHeader) {
      throw new BadRequestException(
        'Only valid GLB version 2 files are supported.',
      );
    }

    const jsonLength = buffer.readUInt32LE(12);
    const jsonType = buffer.readUInt32LE(16);

    if (
      jsonType !== 0x4e4f534a ||
      jsonLength === 0 ||
      jsonLength % 4 !== 0 ||
      20 + jsonLength > buffer.length
    ) {
      throw new BadRequestException('Invalid GLB JSON chunk.');
    }

    try {
      const document = JSON.parse(buffer.toString('utf8', 20, 20 + jsonLength));

      if (document.asset?.version !== '2.0') {
        throw new Error('Invalid asset version.');
      }

      const resources = [
        ...(document.buffers ?? []),
        ...(document.images ?? []),
      ];

      for (const resource of resources) {
        if (
          typeof resource.uri === 'string' &&
          !resource.uri.startsWith('data:')
        ) {
          throw new Error('External resources are not supported.');
        }
      }
    } catch {
      throw new BadRequestException(
        'Upload a valid, self-contained GLB model.',
      );
    }
  }

  private async removeUploadedFile(storageKey: string | null) {
    if (
      !storageKey ||
      !/^models\/uploads\/[a-f0-9-]{36}\/[a-f0-9-]{36}\.glb$/.test(storageKey)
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

      console.warn('Unable to remove model file:', storageKey);
    }
  }
}
